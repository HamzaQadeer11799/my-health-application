import { Injectable, Inject, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { CreateHealthAppDto, RequestHealthValues } from './dto/create-health-data.dto';
import { HealthData } from '@common/database/entities/health-data.entity';
import { ILogger } from '@common/logger/logger.interface';
import { SocketGateway } from '@common/sockets/socket.gateway';
import moment from 'moment-timezone';

@Injectable()
export class HealthDataService {
  constructor(
    @InjectRepository(HealthData)
    private readonly healthDataRepo: Repository<HealthData>,
    private readonly socketGateway: SocketGateway,
    @Inject('LOGGER_SERVICE') private readonly logger: ILogger,
  ) {}

  async create(createHealthAppDto: CreateHealthAppDto): Promise<HealthData> {
    const healthData = this.healthDataRepo.create(createHealthAppDto);
    const savedHealthData = await this.healthDataRepo.save(healthData);

    this.logger.log(
      `Created new health app data for user ${createHealthAppDto.userId}`,
      HealthDataService.name,
    );

    const { socketJson }: any = this.checkUserSafety(createHealthAppDto);

    this.socketGateway.server.emit(
      `healthValuesMobile:${createHealthAppDto.userId}`,
      savedHealthData,
    );
    this.socketGateway.server.emit(`healthValuesDashboard`, savedHealthData);

    return savedHealthData;
  }

  async findByUserId(userId: string): Promise<Record<string, HealthData[]>> {
    this.logger.log(`Fetching health app data for user ${userId}`, HealthDataService.name);

    const healthDataList = await this.healthDataRepo.find({
      where: { userId },
      order: { createdAt: 'DESC' },
    });

    // Group by date
    const grouped = healthDataList.reduce(
      (acc, entry) => {
        const date = moment(entry.createdAt).format('YYYY-MM-DD');
        if (!acc[date]) {
          acc[date] = [];
        }
        acc[date].push(entry);
        return acc;
      },
      {} as Record<string, HealthData[]>,
    );

    return grouped;
  }

  async findAll(): Promise<Record<string, HealthData[]>> {
    const healthDataList = await this.healthDataRepo.find({
      order: { createdAt: 'DESC' },
    });

    // Group by date
    const grouped = healthDataList.reduce(
      (acc, entry) => {
        const date = moment(entry.createdAt).format('YYYY-MM-DD');
        if (!acc[date]) {
          acc[date] = [];
        }
        acc[date].push(entry);
        return acc;
      },
      {} as Record<string, HealthData[]>,
    );

    return grouped;
  }

  async findLatestByUserId(userId: string): Promise<HealthData> {
    const result = await this.healthDataRepo.findOne({
      where: { userId },
      order: { createdAt: 'DESC' },
    });

    if (!result) {
      throw new NotFoundException(`No health app record found for userId: ${userId}`);
    }

    return result;
  }

  async findByTag(tag: string): Promise<HealthData[]> {
    this.logger.log(`Fetching health app data for tag ${tag}`, HealthDataService.name);
    return this.healthDataRepo.find({
      where: { tag },
      order: { createdAt: 'DESC' },
    });
  }

  async findByTagAndUserId(tag: string, userId: string): Promise<HealthData[]> {
    this.logger.log(
      `Fetching health app data for tag ${tag} and user ${userId}`,
      HealthDataService.name,
    );
    return this.healthDataRepo.find({
      where: { tag, userId },
      order: { createdAt: 'DESC' },
    });
  }

  async requestSensorData(userId: string) {
    const socketJson = {
      userId: userId,
      message: 'Requesting sensors data',
    };

    this.socketGateway.server.emit('requestSensorsData', socketJson);
    return { success: true, message: 'Sensor data request sent', socketJson };
  }

  private checkUserSafety(sensorData: CreateHealthAppDto): any {
    const { heartRate, bloodOxygen, bloodPressure, isDanger, isRisk } = sensorData;

    const heartRateThreshold = 100;
    const bloodOxygenThreshold = 90;
    const systolicThreshold = 140;
    const systolicThresholdDown = 100;
    const diastolicThreshold = 90;
    const diastolicThresholdDown = 70;

    let dangerStatus = false;
    let dangerDetails: string[] = [];

    if (isDanger) {
      dangerStatus = true;
      dangerDetails.push('High heart rate');
    }

    if (!isDanger) {
      if (typeof heartRate === 'number' && heartRate > heartRateThreshold) {
        dangerStatus = true;
        dangerDetails.push('High heart rate');
      }

      if (typeof bloodOxygen === 'number' && bloodOxygen < bloodOxygenThreshold) {
        dangerStatus = true;
        dangerDetails.push('Low blood oxygen level');
      }

      if (
        typeof bloodPressure.systolic === 'number' &&
        bloodPressure.systolic > systolicThreshold
      ) {
        dangerStatus = true;
        dangerDetails.push('High systolic blood pressure');
      }

      if (
        typeof bloodPressure.systolic === 'number' &&
        bloodPressure.systolic < systolicThresholdDown
      ) {
        dangerStatus = true;
        dangerDetails.push('low systolic blood pressure');
      }

      if (
        typeof bloodPressure.diastolic === 'number' &&
        bloodPressure.diastolic > diastolicThreshold
      ) {
        dangerStatus = true;
        dangerDetails.push('High diastolic blood pressure');
      }
      if (
        typeof bloodPressure.diastolic === 'number' &&
        bloodPressure.diastolic < diastolicThresholdDown
      ) {
        dangerStatus = true;
        dangerDetails.push('Low diastolic blood pressure');
      }
    }

    const socketJson = {
      message: 'User in Danger',
      code: 'emergency',
      panic: 'true',
      dangerDetails: dangerDetails,
    };

    if (dangerStatus) {
      this.logger.log(
        `User ${sensorData.userId} is in danger: ${dangerDetails.join(', ')}`,
        HealthDataService.name,
      );
      if (isDanger) {
        this.socketGateway.server.emit(`healthDanger:${sensorData.userId}`, socketJson);
      }
      if (isRisk) {
        // this is the socket for user to get notification
      }
    }

    return { dangerStatus, socketJson };
  }

  async requestHealthValues(dto: RequestHealthValues) {
    this.socketGateway.server.emit(`healthValues:${dto.userId}`, dto);
    return { success: true, message: 'Health values request sent', dto };
  }
}
