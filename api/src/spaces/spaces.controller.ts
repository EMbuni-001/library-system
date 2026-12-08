import { Controller, Get } from '@nestjs/common';
import { Space } from '@prisma/client';
import { SpacesService } from './spaces.service';

@Controller('spaces')
export class SpacesController {
  constructor(private readonly spacesService: SpacesService) {}

  @Get()
  async findAll(): Promise<Space[]> {
    return this.spacesService.findAll();
  }
}
