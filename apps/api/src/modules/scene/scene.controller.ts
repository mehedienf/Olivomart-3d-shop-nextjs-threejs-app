import { Body, Controller, Get, Param, Put, UseGuards } from '@nestjs/common';
import { SceneService } from './scene.service';
import { UpsertShelfSceneDto } from './dto/scene.dto';
import { JwtAuthGuard } from '../../common/guards/jwt-auth.guard';
import { RolesGuard } from '../../common/guards/roles.guard';
import { Roles } from '../../common/decorators/roles.decorator';

@Controller('scene')
export class SceneController {
  constructor(private readonly sceneService: SceneService) {}

  @Get()
  getScene() {
    return this.sceneService.getFullScene();
  }

  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles('ADMIN')
  @Put('shelves/:shelfId/products')
  upsertShelf(
    @Param('shelfId') shelfId: string,
    @Body() dto: UpsertShelfSceneDto,
  ) {
    return this.sceneService.upsertShelf(shelfId, dto);
  }
}
