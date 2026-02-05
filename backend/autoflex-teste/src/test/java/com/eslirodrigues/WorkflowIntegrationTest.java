package com.eslirodrigues;

import io.quarkus.test.junit.QuarkusTest;
import io.restassured.http.ContentType;
import org.junit.jupiter.api.Test;

import java.util.List;

import static io.restassured.RestAssured.given;
import static org.junit.jupiter.api.Assertions.assertTrue;

@QuarkusTest
class WorkflowIntegrationTest {

    @Test
    void testDashboardWorkflow() {
        // 1. Create Raw Material (Stock: 100)
        Integer rawMaterialId = given().contentType(ContentType.JSON)
                .body("""
                        {
                            "code": "RM-TEST-001",
                            "name": "Titanium",
                            "stockQuantity": 100.0
                        }
                        """)
                .when().post("/raw-materials")
                .then().statusCode(201)
                .extract().path("id");

        // 2. Create High Value Product (Value: 200)
        Integer highValueProductId = given().contentType(ContentType.JSON)
                .body("""
                        {
                            "code": "PROD-HIGH",
                            "name": "High Value Widget",
                            "value": 200.00
                        }
                        """)
                .when().post("/products")
                .then().statusCode(201)
                .extract().path("id");

        // 3. Link High Value Product (Requires 10 -> Producible: 10 -> Total Value: 2000)
        given().contentType(ContentType.JSON)
                .body(String.format("""
                        {
                            "product": {"id": %d},
                            "rawMaterial": {"id": %d},
                            "quantityRequired": 10.0
                        }
                        """, highValueProductId, rawMaterialId))
                .when().post("/product-compositions")
                .then().statusCode(201);

        // 4. Create Low Value Product (Value: 50)
        Integer lowValueProductId = given().contentType(ContentType.JSON)
                .body("""
                        {
                            "code": "PROD-LOW",
                            "name": "Low Value Widget",
                            "value": 50.00
                        }
                        """)
                .when().post("/products")
                .then().statusCode(201)
                .extract().path("id");

        // 5. Link Low Value Product (Requires 5 -> Producible: 20 -> Total Value: 1000)
        given().contentType(ContentType.JSON)
                .body(String.format("""
                        {
                            "product": {"id": %d},
                            "rawMaterial": {"id": %d},
                            "quantityRequired": 5.0
                        }
                        """, lowValueProductId, rawMaterialId))
                .when().post("/product-compositions")
                .then().statusCode(201);

        // 6. Check Dashboard Order
        List<String> codes = given()
                .when().get("/dashboard")
                .then().statusCode(200)
                .extract().jsonPath().getList("code");

        int highIndex = codes.indexOf("PROD-HIGH");
        int lowIndex = codes.indexOf("PROD-LOW");

        assertTrue(highIndex != -1, "High value product should be in dashboard");
        assertTrue(lowIndex != -1, "Low value product should be in dashboard");
        
        // Lower index means it appears earlier in the list (higher priority)
        assertTrue(highIndex < lowIndex, 
            String.format("High value product (Index %d) should be ranked " +
                    "higher than Low value product (Index %d)", highIndex, lowIndex));
    }
}