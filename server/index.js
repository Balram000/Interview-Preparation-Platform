const app = require('./app');
const connectDB = require('./db/connect');
const config = require('./config/config');

const start = async () => {
  try {
    await connectDB();

    const server = app.listen(config.port, () => {
      console.log(`✓ Server running on port ${config.port} (${config.nodeEnv})`);
      console.log(`✓ Environment: ${config.nodeEnv}`);
      console.log(`✓ Client URL: ${config.clientUrl}`);
    });

    const shutdown = async (signal) => {
      console.log(`\n${signal} received, shutting down gracefully...`);
      server.close(async () => {
        try {
          await require('mongoose').connection.close();
          console.log('✓ MongoDB connection closed');
          process.exit(0);
        } catch (error) {
          console.error('✗ Error during shutdown:', error);
          process.exit(1);
        }
      });
    };

    ['SIGTERM', 'SIGINT'].forEach((signal) => process.on(signal, () => shutdown(signal)));

    process.on('unhandledRejection', (reason, promise) => {
      console.error('Unhandled Rejection at:', promise, 'reason:', reason);
    });

    process.on('uncaughtException', (error) => {
      console.error('Uncaught Exception:', error);
      process.exit(1);
    });

  } catch (error) {
    console.error('✗ Failed to start server:', error.message);
    process.exit(1);
  }
};

start();
