import {
  Body,
  Controller,
  Delete,
  Get,
  Headers,
  Param,
  Patch,
  Post,
  Req,
  UseGuards,
} from '@nestjs/common';
import { CartService } from './cart.service';
import { AddCartItemDto, UpdateCartItemDto } from './dto/cart.dto';
import {
  OptionalJwtAuthGuard,
  type AuthenticatedRequest,
} from '../../common/guards/jwt-auth.guard';

@UseGuards(OptionalJwtAuthGuard)
@Controller('cart')
export class CartController {
  constructor(private readonly cartService: CartService) {}

  @Get()
  getCart(
    @Req() req: AuthenticatedRequest,
    @Headers('x-guest-session-id') guestSessionId?: string,
  ) {
    return this.cartService.getCartSummary({
      userId: req.user?.sub,
      guestSessionId,
    });
  }

  @Post('items')
  addItem(
    @Req() req: AuthenticatedRequest,
    @Headers('x-guest-session-id') guestSessionId: string | undefined,
    @Body() dto: AddCartItemDto,
  ) {
    return this.cartService.addItem(
      { userId: req.user?.sub, guestSessionId },
      dto.productId,
      dto.quantity,
    );
  }

  @Patch('items/:productId')
  updateItem(
    @Req() req: AuthenticatedRequest,
    @Headers('x-guest-session-id') guestSessionId: string | undefined,
    @Param('productId') productId: string,
    @Body() dto: UpdateCartItemDto,
  ) {
    return this.cartService.updateItemQuantity(
      { userId: req.user?.sub, guestSessionId },
      productId,
      dto.quantity,
    );
  }

  @Delete('items/:productId')
  removeItem(
    @Req() req: AuthenticatedRequest,
    @Headers('x-guest-session-id') guestSessionId: string | undefined,
    @Param('productId') productId: string,
  ) {
    return this.cartService.removeItem(
      { userId: req.user?.sub, guestSessionId },
      productId,
    );
  }

  @Delete()
  clearCart(
    @Req() req: AuthenticatedRequest,
    @Headers('x-guest-session-id') guestSessionId?: string,
  ) {
    return this.cartService.clearCart({
      userId: req.user?.sub,
      guestSessionId,
    });
  }
}
