import { createApp } from "./app";

const port = Number(process.env.PORT ?? 4000);
const app = createApp();

app
  .listen({ port, host: "0.0.0.0" })
  .then(() => {
    app.log.info(`sports-centre api running on ${port}`);
  })
  .catch((error) => {
    app.log.error(error);
    process.exit(1);
  });
