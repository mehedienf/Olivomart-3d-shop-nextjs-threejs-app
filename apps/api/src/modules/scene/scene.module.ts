import { Module } from '@nestjs/common';
import { MongooseModule } from '@nestjs/mongoose';
import { ShelfScene, ShelfSceneSchema } from './schemas/shelf-scene.schema';
import { SceneService } from './scene.service';
import { SceneController } from './scene.controller';
import { ProductsModule } from '../products/products.module';
import { CategoriesModule } from '../categories/categories.module';

@Module({
  imports: [
    MongooseModule.forFeature([
      { name: ShelfScene.name, schema: ShelfSceneSchema },
    ]),
    ProductsModule,
    CategoriesModule,
  ],
  providers: [SceneService],
  controllers: [SceneController],
  exports: [MongooseModule, SceneService],
})
export class SceneModule {}
