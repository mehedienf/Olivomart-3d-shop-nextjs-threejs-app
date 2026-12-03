import { ConflictException, Injectable } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import type { Model } from 'mongoose';
import type { CategoryDto } from '@3dshop/shared';
import { Category, type CategoryDocument } from './schemas/category.schema';
import type { CreateCategoryDto } from './dto/category.dto';

@Injectable()
export class CategoriesService {
  constructor(
    @InjectModel(Category.name)
    private readonly categoryModel: Model<CategoryDocument>,
  ) {}

  async findAll(): Promise<CategoryDto[]> {
    const docs = await this.categoryModel.find().sort({ name: 1 }).lean();
    return docs.map((doc) => ({
      id: doc._id.toString(),
      name: doc.name,
      slug: doc.slug,
      zoneId: doc.zoneId,
      accentColor: doc.accentColor,
      description: doc.description,
    }));
  }

  async create(dto: CreateCategoryDto): Promise<CategoryDto> {
    const slug = dto.slug.trim().toLowerCase();
    const exists = await this.categoryModel.findOne({ slug }).lean();
    if (exists) {
      throw new ConflictException(`Category slug "${slug}" already exists`);
    }

    const created = await this.categoryModel.create({
      name: dto.name.trim(),
      slug,
      zoneId: dto.zoneId,
      accentColor: dto.accentColor ?? '#10b981',
      description: dto.description?.trim(),
    });

    return {
      id: created._id.toString(),
      name: created.name,
      slug: created.slug,
      zoneId: created.zoneId,
      accentColor: created.accentColor,
      description: created.description,
    };
  }
}
