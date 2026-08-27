import { NestFactory } from '@nestjs/core';
import { AppModule } from './app.module';
import { DocumentBuilder, SwaggerModule } from '@nestjs/swagger';
import { ResponseInterceptor } from '@common/interceptors/response.interceptor';
import { ValidationPipe } from '@nestjs/common';
import { HttpExceptionFilter } from '@common/filters/http-exception.filter';
import { ILogger } from '@common/logger/logger.interface';
import * as bodyParser from 'body-parser';
async function bootstrap() {
  const app = await NestFactory.create(AppModule, { cors: true });
  const loggerService: ILogger = app.get('LOGGER_SERVICE');
  // Register exception filter with injected logger
  app.useGlobalFilters(new HttpExceptionFilter(loggerService));

  app.useGlobalInterceptors(new ResponseInterceptor());
  app.useGlobalPipes(new ValidationPipe({ whitelist: true, transform: true }));
  // Swagger setup
  const config = new DocumentBuilder()
    .setTitle('MyApp API')
    .setDescription('API documentation for authentication and user management')
    .setVersion('1.0')
    .addBearerAuth() // adds JWT auth to Swagger
    .build();

  //
  // 🔥 Increase payload limit HERE
  app.use(bodyParser.json({ limit: '50mb' }));
  app.use(bodyParser.urlencoded({ limit: '50mb', extended: true }));
  const document = SwaggerModule.createDocument(app, config);
  SwaggerModule.setup('api/docs', app, document);

  await app.listen(process.env.PORT || 3001);
}
void bootstrap();
