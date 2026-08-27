import {
  Controller,
  Post,
  Body,
  Get,
  Param,
  Query,
  HttpException,
  HttpStatus,
  UseGuards,
} from '@nestjs/common';
import {
  ApiTags,
  ApiOperation,
  ApiResponse,
  ApiParam,
  ApiQuery,
  ApiBearerAuth,
} from '@nestjs/swagger';
import { IngestService } from './ingest.service';
import { DEFAULT_BATCH_PAGE, MAX_BATCH_PAGE } from './daily-batch.repository';
import { IngestDailyRawDto } from './dto/ingest-daily-raw.dto';
import { DailyBatch } from '@common/database/entities/daily-batch.entity';
import { JwtAuthGuard } from '@common/guards/jwt-auth.guard';
import { LoginUser } from '@common/decorators/login.user.decorator';

@ApiTags('Daily Batches')
@UseGuards(JwtAuthGuard)
@ApiBearerAuth()
@Controller('daily-batches')
export class IngestController {
  constructor(private readonly ingestService: IngestService) {}

  @Post('ingest')
  @ApiOperation({
    summary: 'Ingest a new daily raw data batch',
    description:
      'Accepts raw JSON data from wearable or device integrations, stores it, and enqueues a background job for parsing.',
  })
  @ApiResponse({ status: 201, description: 'Batch successfully ingested', type: DailyBatch })
  @ApiResponse({ status: 400, description: 'Validation failed or duplicate checksum' })
  async ingest(@Body() dto: IngestDailyRawDto, @LoginUser() user): Promise<DailyBatch> {
    try {
      return await this.ingestService.ingestDailyRaw(dto, user?.id as string);
    } catch (error) {
      throw new HttpException({ success: false, message: error.message }, HttpStatus.BAD_REQUEST);
    }
  }

  @Get('user/')
  @ApiOperation({
    summary: 'Get batches for a specific user, newest first',
    description: `Paginated. Defaults to the newest ${DEFAULT_BATCH_PAGE} batches; ${MAX_BATCH_PAGE} is the maximum page size.`,
  })
  @ApiQuery({ name: 'limit', required: false, type: Number })
  @ApiQuery({ name: 'offset', required: false, type: Number })
  @ApiResponse({ status: 200, description: 'List of daily batches', type: [DailyBatch] })
  async getUserBatches(
    @LoginUser() user,
    @Query('limit') limit?: string,
    @Query('offset') offset?: string,
  ): Promise<DailyBatch[]> {
    return this.ingestService.getUserBatches(
      user?.id as string,
      limit ? Number(limit) : undefined,
      offset ? Number(offset) : undefined,
    );
  }

  @Get(':id')
  @ApiOperation({ summary: 'Get a specific batch by ID' })
  @ApiParam({ name: 'id', description: 'Batch UUID' })
  @ApiQuery({
    name: 'details',
    required: false,
    type: Boolean,
    description: 'Include related samples and sleep data',
  })
  @ApiResponse({ status: 200, description: 'Daily batch details', type: DailyBatch })
  async getBatchById(@Param('id') id: string, @Query('details') details?: string) {
    return this.ingestService.getBatchById(id, details === 'true');
  }

  @Get('status/:id')
  @ApiOperation({ summary: 'Check the parsing status of a batch' })
  @ApiParam({ name: 'id', description: 'Batch UUID' })
  @ApiResponse({
    status: 200,
    description: 'Returns batch status and whether parsing is completed',
    schema: {
      example: { id: 'uuid', status: 'parsed', parsed: true },
    },
  })
  async getBatchStatus(@Param('id') id: string) {
    const batch = await this.ingestService.getBatchById(id);
    if (!batch) {
      throw new HttpException('Batch not found', HttpStatus.NOT_FOUND);
    }
    return { id: batch.id, status: batch.status, parsed: batch.status === 'parsed' };
  }

  @Post('retry/:id')
  @ApiOperation({ summary: 'Requeue a failed or pending batch for parsing' })
  @ApiParam({ name: 'id', description: 'Batch UUID' })
  @ApiResponse({
    status: 200,
    description: 'Batch successfully requeued for parsing',
    schema: { example: { message: 'Batch requeued successfully', id: 'uuid' } },
  })
  async retryBatch(@Param('id') id: string) {
    const batch = await this.ingestService.getBatchById(id);
    if (!batch) {
      throw new HttpException('Batch not found', HttpStatus.NOT_FOUND);
    }

    await this.ingestService.retryBatch(id);
    return { message: 'Batch requeued successfully', id };
  }
}
