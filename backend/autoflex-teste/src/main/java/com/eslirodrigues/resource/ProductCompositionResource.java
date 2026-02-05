package com.eslirodrigues.resource;

import com.eslirodrigues.model.Product;
import com.eslirodrigues.model.ProductComposition;
import com.eslirodrigues.model.RawMaterial;
import jakarta.transaction.Transactional;
import jakarta.ws.rs.*;
import jakarta.ws.rs.core.MediaType;
import jakarta.ws.rs.core.Response;
import java.util.List;

@Path("/product-compositions")
@Produces(MediaType.APPLICATION_JSON)
@Consumes(MediaType.APPLICATION_JSON)
public class ProductCompositionResource {

    @GET
    public List<ProductComposition> list() {
        return ProductComposition.listAll();
    }

    @GET
    @Path("/product/{productId}")
    public List<ProductComposition> listByProduct(@PathParam("productId") Long productId) {
        return ProductComposition.list("product.id", productId);
    }

    @POST
    @Transactional
    public Response create(ProductComposition composition) {
        if (composition.product == null || composition.product.id == null ||
            composition.rawMaterial == null || composition.rawMaterial.id == null) {
            throw new WebApplicationException("Product and Raw Material IDs are required.", 400);
        }

        Product product = Product.findById(composition.product.id);
        RawMaterial rawMaterial = RawMaterial.findById(composition.rawMaterial.id);

        if (product == null || rawMaterial == null) {
            throw new WebApplicationException("Product or Raw Material not found.", 404);
        }

        composition.product = product;
        composition.rawMaterial = rawMaterial;
        composition.persist();
        
        return Response.status(Response.Status.CREATED).entity(composition).build();
    }

    @PUT
    @Path("/{id}")
    @Transactional
    public ProductComposition update(@PathParam("id") Long id, ProductComposition composition) {
        ProductComposition entity = ProductComposition.findById(id);
        if (entity == null) {
            throw new WebApplicationException("Composition not found", 404);
        }
        entity.quantityRequired = composition.quantityRequired;
        return entity;
    }

    @DELETE
    @Path("/{id}")
    @Transactional
    public void delete(@PathParam("id") Long id) {
        ProductComposition.deleteById(id);
    }
    
    @DELETE
    @Path("/product/{productId}/raw-material/{rawMaterialId}")
    @Transactional
    public void deleteByAssociation(
            @PathParam("productId") Long productId,
            @PathParam("rawMaterialId") Long rawMaterialId
    ) {
        ProductComposition.delete(
                "product.id = ?1 and rawMaterial.id = ?2", productId, rawMaterialId
        );
    }
}