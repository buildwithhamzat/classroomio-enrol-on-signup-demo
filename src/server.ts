import { config } from '@config';

import { app } from './app';

app.listen(config.port, () => {
  console.log(`Acme Solar is running at http://localhost:${config.port}`);
});
