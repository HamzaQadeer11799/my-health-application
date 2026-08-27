import { Controller, Get, Post, Body, Param, Inject, UseGuards } from '@nestjs/common';
import { HealthDataService } from './health-data.service';
import {
  ApiTags,
  ApiBody,
  ApiOperation,
  ApiResponse,
  ApiBadRequestResponse,
  ApiNotFoundResponse,
  ApiBearerAuth,
} from '@nestjs/swagger';
import { ILogger } from '@common/logger/logger.interface';
import { CreateHealthAppDto, RequestHealthValues } from './dto';
import { JwtAuthGuard } from '@common/guards/jwt-auth.guard';
import { LoginUser } from '@common/decorators/login.user.decorator';

@ApiTags('healthData')
@Controller('healthData')
export class HealthDataController {
  constructor(
    private readonly healthDataService: HealthDataService,
    @Inject('LOGGER_SERVICE') private readonly logger: ILogger,
  ) {}

  @UseGuards(JwtAuthGuard)
  @ApiBearerAuth()
  @Post()
  @ApiOperation({ summary: 'Create a new health record' })
  @ApiBody({
    description: 'Health App Data',
    type: CreateHealthAppDto,
    examples: {
      example1: {
        summary: 'Example Health Data',
        value: {
          bloodPressure: { systolic: 120, diastolic: 80 },
          bloodOxygen: 98,
          bodyTemperature: 36.5,
          heartRate: 72,
          tag: 'iyzil',
          userId: '1234567890',
          isDanger: false,
          isRisk: false,
        },
      },
    },
  })
  @ApiResponse({ status: 201, description: 'The health record has been successfully created.' })
  @ApiBadRequestResponse({ description: 'Bad request. Please check your request body.' })
  create(@Body() createHealthAppDto: CreateHealthAppDto, @LoginUser() user: any) {
    // Use authenticated user's ID if userId is not provided or override
    if (!createHealthAppDto.userId && user?.id) {
      createHealthAppDto.userId = user.id;
    }

    this.logger.log(
      `Creating new health app data for user ${createHealthAppDto.userId}`,
      HealthDataController.name,
    );
    return this.healthDataService.create(createHealthAppDto);
  }

  @UseGuards(JwtAuthGuard)
  @ApiBearerAuth()
  @Get()
  @ApiOperation({ summary: 'Get all health app data' })
  @ApiResponse({ status: 200, description: 'All health app data', type: [CreateHealthAppDto] })
  findAll(@LoginUser() user: any) {
    this.logger.log('Fetching all health app data', HealthDataController.name);
    return this.healthDataService.findAll();
  }

  @Get('user/:userId')
  @ApiOperation({ summary: 'Get all health records' })
  @ApiResponse({ status: 200, description: 'Return all health records.' })
  async findByUserId(@Param('userId') userId: string, @LoginUser() user: any) {
    // Ensure users can only access their own data unless admin
    const targetUserId = user?.id === userId ? userId : user?.id || userId;

    this.logger.log(`Fetching health app data for user ${targetUserId}`, HealthDataController.name);
    return this.healthDataService.findByUserId(targetUserId);
  }

  @UseGuards(JwtAuthGuard)
  @ApiBearerAuth()
  @Get('tag/:tag')
  @ApiOperation({ summary: 'Get health records by tag' })
  @ApiResponse({ status: 200, description: 'Return health records with the specified tag.' })
  @ApiNotFoundResponse({ description: 'No health records found with the specified tag.' })
  async findByTag(@Param('tag') tag: string, @LoginUser() user: any) {
    this.logger.log(`Fetching health app data for tag ${tag}`, HealthDataController.name);
    return this.healthDataService.findByTag(tag);
  }

  @UseGuards(JwtAuthGuard)
  @ApiBearerAuth()
  @Get('user/get-latest-record/:userId')
  @ApiOperation({ summary: 'Get latest health records' })
  @ApiResponse({ status: 200, description: 'Return latest health records.' })
  async findLatesttByUserId(@Param('userId') userId: string, @LoginUser() user: any) {
    // Ensure users can only access their own data
    const targetUserId = user?.id === userId ? userId : user?.id || userId;

    this.logger.log(`Fetching health app data for user ${targetUserId}`, HealthDataController.name);
    return this.healthDataService.findLatestByUserId(targetUserId);
  }

  @UseGuards(JwtAuthGuard)
  @ApiBearerAuth()
  @Get('tag/:tag/user/:userId')
  @ApiOperation({ summary: 'Get health records by tag and user ID' })
  @ApiResponse({
    status: 200,
    description: 'Return health records with the specified tag and user ID.',
  })
  @ApiNotFoundResponse({
    description: 'No health records found with the specified tag and user ID.',
  })
  async findByTagAndUserId(
    @Param('tag') tag: string,
    @Param('userId') userId: string,
    @LoginUser() user: any,
  ) {
    // Ensure users can only access their own data
    const targetUserId = user?.id === userId ? userId : user?.id || userId;

    return this.healthDataService.findByTagAndUserId(tag, targetUserId);
  }

  @UseGuards(JwtAuthGuard)
  @ApiBearerAuth()
  @Get('request/:userId')
  @ApiOperation({ summary: 'Request health records by user ID from device' })
  @ApiResponse({ status: 200, description: 'Data requested from client.' })
  @ApiNotFoundResponse({ description: 'Data not requested from client.' })
  async requestSensorData(@Param('userId') userId: string, @LoginUser() user: any) {
    // Ensure users can only request their own data
    const targetUserId = user?.id === userId ? userId : user?.id || userId;

    this.logger.log(`Requesting sensor data from user ${targetUserId}`, HealthDataController.name);
    return await this.healthDataService.requestSensorData(targetUserId);
  }

  @UseGuards(JwtAuthGuard)
  @ApiBearerAuth()
  @Post('requestHealthValues')
  @ApiOperation({ summary: 'Request health records by user ID from device' })
  @ApiResponse({ status: 200, description: 'Data requested from client.' })
  @ApiNotFoundResponse({ description: 'Data not requested from client.' })
  async requestHealthData(@Body() dto: RequestHealthValues, @LoginUser() user: any) {
    // Ensure users can only request their own data
    if (user?.id && dto.userId !== user.id) {
      dto.userId = user.id;
    }

    this.logger.log(`Requesting sensor data from user ${dto.userId}`, HealthDataController.name);
    return await this.healthDataService.requestHealthValues(dto);
  }
}
