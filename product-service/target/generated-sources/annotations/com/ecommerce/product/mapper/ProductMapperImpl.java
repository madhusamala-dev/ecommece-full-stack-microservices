package com.ecommerce.product.mapper;

import com.ecommerce.product.dto.ProductDto;
import com.ecommerce.product.entity.Product;
import java.util.ArrayList;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;
import javax.annotation.processing.Generated;
import org.springframework.stereotype.Component;

@Generated(
    value = "org.mapstruct.ap.MappingProcessor",
    date = "2026-06-15T10:13:29+0530",
    comments = "version: 1.6.3, compiler: javac, environment: Java 21.0.9 (Oracle Corporation)"
)
@Component
public class ProductMapperImpl implements ProductMapper {

    @Override
    public ProductDto toProductDto(Product product) {
        if ( product == null ) {
            return null;
        }

        ProductDto.ProductDtoBuilder productDto = ProductDto.builder();

        productDto.id( product.getId() );
        productDto.productCode( product.getProductCode() );
        productDto.name( product.getName() );
        productDto.description( product.getDescription() );
        productDto.price( product.getPrice() );
        productDto.stock( product.getStock() );
        productDto.brand( product.getBrand() );
        productDto.category( product.getCategory() );
        List<String> list = product.getImages();
        if ( list != null ) {
            productDto.images( new ArrayList<String>( list ) );
        }
        productDto.rating( product.getRating() );
        productDto.reviewCount( product.getReviewCount() );
        Map<String, String> map = product.getSpecifications();
        if ( map != null ) {
            productDto.specifications( new LinkedHashMap<String, String>( map ) );
        }
        productDto.active( product.isActive() );

        return productDto.build();
    }

    @Override
    public List<ProductDto> toProductDtoList(List<Product> products) {
        if ( products == null ) {
            return null;
        }

        List<ProductDto> list = new ArrayList<ProductDto>( products.size() );
        for ( Product product : products ) {
            list.add( toProductDto( product ) );
        }

        return list;
    }

    @Override
    public Product toProduct(ProductDto productDto) {
        if ( productDto == null ) {
            return null;
        }

        Product.ProductBuilder product = Product.builder();

        product.id( productDto.getId() );
        product.productCode( productDto.getProductCode() );
        product.name( productDto.getName() );
        product.description( productDto.getDescription() );
        product.price( productDto.getPrice() );
        product.stock( productDto.getStock() );
        product.brand( productDto.getBrand() );
        product.category( productDto.getCategory() );
        List<String> list = productDto.getImages();
        if ( list != null ) {
            product.images( new ArrayList<String>( list ) );
        }
        product.rating( productDto.getRating() );
        product.reviewCount( productDto.getReviewCount() );
        Map<String, String> map = productDto.getSpecifications();
        if ( map != null ) {
            product.specifications( new LinkedHashMap<String, String>( map ) );
        }
        product.active( productDto.isActive() );

        return product.build();
    }
}
