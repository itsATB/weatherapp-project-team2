# React + Vite

This template provides a minimal setup to get React working in Vite with HMR and some ESLint rules.

## AI weather briefing

Create `.env.local` in this frontend directory and set:

```env
VITE_OPENAI_API_KEY=your_openai_api_key
```

Restart the Vite development server after changing the environment file. The
briefing feature sends the displayed weather conditions directly from the
browser to OpenAI.

Vite embeds `VITE_` variables in browser code, so this key is visible to users
and must not be used for a public deployment. Use a server-side endpoint to
protect the key before deploying.

Currently, two official plugins are available:

- [@vitejs/plugin-react](https://github.com/vitejs/vite-plugin-react/blob/main/packages/plugin-react) uses [Oxc](https://oxc.rs)
- [@vitejs/plugin-react-swc](https://github.com/vitejs/vite-plugin-react/blob/main/packages/plugin-react-swc) uses [SWC](https://swc.rs/)

## React Compiler

The React Compiler is not enabled on this template because of its impact on dev & build performances. To add it, see [this documentation](https://react.dev/learn/react-compiler/installation).

## Expanding the ESLint configuration

If you are developing a production application, we recommend using TypeScript with type-aware lint rules enabled. Check out the [TS template](https://github.com/vitejs/vite/tree/main/packages/create-vite/template-react-ts) for information on how to integrate TypeScript and [`typescript-eslint`](https://typescript-eslint.io) in your project.
