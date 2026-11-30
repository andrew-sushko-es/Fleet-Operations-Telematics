import { Module } from '@nestjs/common';
import { AppController } from './app.controller.js';
import { AppService } from './app.service.js';
import { VehiclesModule } from './vehicles/vehicles.module.js';

@Module({
  imports: [VehiclesModule],
  controllers: [AppController],
  providers: [AppService],
})
export class AppModule {}
