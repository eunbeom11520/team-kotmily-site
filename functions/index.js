
const { onCall, HttpsError } = require("firebase-functions/v2/https");
const { initializeApp } = require("firebase-admin/app");
const { getFirestore } = require("firebase-admin/firestore");
const { getMessaging } = require("firebase-admin/messaging");
const crypto = require("crypto");

initializeApp();

const db = getFirestore();
const DEFAULT_ADMIN = "eunbeom11520@gmail.com";
const STATE_PATH = "team_velo_public/state_PUBLIC_MAIN";

function normalizeEmail(email) {
  return String(email || "").trim().toLowerCase();
}

function getAdminEmails(state) {
  const emails = Array.isArray(state.adminEmails)
    ? state.adminEmails
    : [];

  return [
    DEFAULT_ADMIN,
    ...emails.map((item) =>
      typeof item === "string" ? item : item?.email
    )
  ].map(normalizeEmail).filter(Boolean);
}

exports.registerPushToken = onCall(
  { region: "us-central1" },
  async (request) => {
    if (!request.auth) {
      throw new HttpsError(
        "unauthenticated",
        "로그인이 필요합니다."
      );
    }

    const token = String(request.data?.token || "").trim();

    if (!token || token.length > 4096) {
      throw new HttpsError(
        "invalid-argument",
        "유효한 푸시 토큰이 필요합니다."
      );
    }

    const uid = request.auth.uid;
    const email = normalizeEmail(request.auth.token.email);
    const tokenId = crypto
      .createHash("sha256")
      .update(token)
      .digest("hex");

    await db.collection("pushTokens").doc(tokenId).set({
      token,
      uid,
      email,
      updatedAt: new Date().toISOString()
    }, { merge: true });

    return { success: true };
  }
);

exports.sendPushNotification = onCall(
  { region: "us-central1" },
  async (request) => {
    if (!request.auth) {
      throw new HttpsError(
        "unauthenticated",
        "로그인이 필요합니다."
      );
    }

    const callerEmail = normalizeEmail(
      request.auth.token.email
    );

    const stateSnapshot = await db.doc(STATE_PATH).get();
    const state = stateSnapshot.exists
      ? stateSnapshot.data()
      : {};

    const adminEmails = getAdminEmails(state);

    if (!adminEmails.includes(callerEmail)) {
      throw new HttpsError(
        "permission-denied",
        "관리자만 푸시 알림을 보낼 수 있습니다."
      );
    }

    const title = String(
      request.data?.title || "Team Kotmily"
    ).trim().slice(0, 100);

    const body = String(
      request.data?.body || request.data?.message || ""
    ).trim().slice(0, 1000);

    if (!body) {
      throw new HttpsError(
        "invalid-argument",
        "알림 내용을 입력해 주세요."
      );
    }

    const tokenSnapshot = await db
      .collection("pushTokens")
      .get();

    if (tokenSnapshot.empty) {
      return {
        success: true,
        sent: 0,
        message: "등록된 푸시 기기가 없습니다."
      };
    }

    const tokenDocs = tokenSnapshot.docs;
    const results = [];
    const invalidTokenIds = [];

    for (let i = 0; i < tokenDocs.length; i += 500) {
      const batch = tokenDocs.slice(i, i + 500);
      const tokens = batch.map((doc) => doc.data().token);

      const response = await getMessaging().sendEachForMulticast({
        tokens,
        notification: { title, body },
        data: {
          title,
          body,
          url: "/"
        },
        webpush: {
          notification: {
            title,
            body,
            icon: "/icon-192.png"
          },
          fcmOptions: {
            link: "/"
          }
        }
      });

      results.push(response);

      response.responses.forEach((result, index) => {
        if (
          !result.success &&
          (
            result.error?.code ===
              "messaging/registration-token-not-registered" ||
            result.error?.code ===
              "messaging/invalid-registration-token"
          )
        ) {
          invalidTokenIds.push(batch[index].id);
        }
      });
    }

    await Promise.all(
      invalidTokenIds.map((id) =>
        db.collection("pushTokens").doc(id).delete()
      )
    );

    const sent = results.reduce(
      (sum, result) => sum + result.successCount,
      0
    );

    const failed = results.reduce(
      (sum, result) => sum + result.failureCount,
      0
    );

    return {
      success: true,
      sent,
      failed,
      removedInvalidTokens: invalidTokenIds.length
    };
  }
);
