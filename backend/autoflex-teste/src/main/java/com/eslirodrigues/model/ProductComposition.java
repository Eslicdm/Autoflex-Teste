package com.eslirodrigues.model;

import io.quarkus.hibernate.orm.panache.PanacheEntity;
import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.JoinColumn;
import jakarta.persistence.ManyToOne;
import jakarta.persistence.Table;
import jakarta.persistence.UniqueConstraint;

@Entity
@Table(uniqueConstraints = @UniqueConstraint(columnNames = {"product_id", "rawmaterial_id"}))
public class ProductComposition extends PanacheEntity {

    @ManyToOne
    @JoinColumn(name = "product_id", nullable = false)
    public Product product;

    @ManyToOne
    @JoinColumn(name = "rawmaterial_id", nullable = false)
    public RawMaterial rawMaterial;

    @Column(nullable = false)
    public Double quantityRequired;
}