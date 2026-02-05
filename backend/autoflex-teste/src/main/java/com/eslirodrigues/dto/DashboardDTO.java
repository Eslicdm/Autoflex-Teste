package com.eslirodrigues.dto;

import java.math.BigDecimal;

public record DashboardDTO(
    String code,
    String product,
    BigDecimal unitValue,
    Integer producibleQuantity,
    BigDecimal totalValue
) {}