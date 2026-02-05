package com.eslirodrigues.service;

import com.eslirodrigues.dto.DashboardDTO;
import com.eslirodrigues.model.Product;
import com.eslirodrigues.model.ProductComposition;
import jakarta.enterprise.context.ApplicationScoped;
import java.math.BigDecimal;
import java.util.ArrayList;
import java.util.Collections;
import java.util.List;
import java.util.Map;
import java.util.stream.Collectors;

@ApplicationScoped
public class DashboardService {

    public List<DashboardDTO> getDashboardData() {
        // Fetch all data needed
        List<Product> products = Product.listAll();
        List<ProductComposition> allCompositions = ProductComposition.listAll();

        // Group compositions by Product ID to avoid N+1 queries inside the loop
        Map<Long, List<ProductComposition>> compositionMap = allCompositions.stream()
                .collect(Collectors.groupingBy(c -> c.product.id));

        List<DashboardDTO> dashboardData = new ArrayList<>();

        for (Product product : products) {
            List<ProductComposition> compositions =
                    compositionMap.getOrDefault(product.id, Collections.emptyList());

            int producible = 0;

            if (!compositions.isEmpty()) {
                // Start with Max Integer and find the limiting factor (bottleneck)
                producible = Integer.MAX_VALUE;

                for (ProductComposition comp : compositions) {
                    if (comp.quantityRequired > 0) {
                        int possibleWithThisMaterial =
                                (int) (comp.rawMaterial.stockQuantity / comp.quantityRequired);
                        producible = Math.min(producible, possibleWithThisMaterial);
                    }
                }
                // If for some reason producible is still MAX_VALUE (e.g. 0 required), reset to 0
                if (producible == Integer.MAX_VALUE) producible = 0;
            }

            BigDecimal totalValue = product.value.multiply(new BigDecimal(producible));

            dashboardData.add(new DashboardDTO(
                    product.code,
                    product.name,
                    product.value,
                    producible,
                    totalValue
            ));
        }

        // Sort by Total Value Descending (Highest value first)
        return dashboardData.stream()
                .sorted((d1, d2) -> d2.totalValue().compareTo(d1.totalValue()))
                .collect(Collectors.toList());
    }
}