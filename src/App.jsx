error during build:
  Build failed with 1 error:
  
  [builtin:vite-transform] Expected `}` but found `EOF`
      ╭─[ src/App.jsx:96:33 ]
      │
   96 │   highlights: '최근 입상 & 갤러리 요약',
      │                                          │ 
      │                                          ╰─ `}` expected
  ────╯
  
      at aggregateBindingErrorsIntoJsError (file:///vercel/build/node_modules/rolldown/dist/shared/error-DOmpHbYe.mjs:110:18)
      at unwrapBindingResult (file:///vercel/build/node_modules/rolldown/dist/shared/error-DOmpHbYe.mjs:78:128)
      at #build (file:///vercel/build/node_modules/rolldown/dist/shared/rolldown-JuyotaBO.mjs:121:26)
      at async buildEnvironment (file:///vercel/build/node_modules/vite/dist/node/chunks/node.js:35261:66)
      at async Object.build (file:///vercel/build/node_modules/vite/dist/node/chunks/node.js:35701:19)
      at async Object.buildApp (file:///vercel/build/node_modules/vite/dist/node/chunks/node.js:35698:153)
      at async CAC.<anonymous> (file:///vercel/build/node_modules/vite/dist/node/cli.js:1035:3) {
    errors: [Getter/Setter]
  }
Error: [BUILD_UTILS_SPAWN_1] Command "npm run build" exited with 1
