describe('Full user workflow', () => {
  // These variables will hold the IDs of the entities created during the test
  // so we can clean them up afterwards.
  let rawMaterialId: number;
  let highValueProductId: number;
  let lowValueProductId: number;

  // Generate a unique suffix to avoid collision with existing database data
  const uniqueId = Date.now();

  const rawMaterial = {
    code: `CY-RM-${uniqueId}`,
    name: `Cypressium ${uniqueId}`,
    stock: '1000',
  };

  const highValueProduct = {
    code: `CY-PROD-HIGH-${uniqueId}`,
    name: `High-Value Product ${uniqueId}`,
    value: '500',
    compositionQty: '10', // Producible: 1000 / 10 = 100. Total Value: 100 * 500 = 50000
  };

  const lowValueProduct = {
    code: `CY-PROD-LOW-${uniqueId}`,
    name: `Low-Value Product ${uniqueId}`,
    value: '100',
    compositionQty: '20', // Producible: 1000 / 20 = 50. Total Value: 50 * 100 = 5000
  };

  afterEach(() => {
    cy.log('Cleaning up test data...');

    // Helper to delete a product and its compositions to avoid FK constraint errors (500)
    const deleteProductAndCompositions = (productId: number) => {
      if (productId) {
        // 1. Get compositions for the product
        cy.request({
          method: 'GET',
          url: `http://localhost:8080/product-compositions/product/${productId}`,
          failOnStatusCode: false
        }).then((response) => {
          if (response.status === 200 && Array.isArray(response.body)) {
            // 2. Delete each composition
            response.body.forEach((comp: any) => {
              cy.request({
                method: 'DELETE',
                url: `http://localhost:8080/product-compositions/${comp.id}`,
                failOnStatusCode: false
              });
            });
          }
        }).then(() => {
          // 3. Delete the product
          cy.request({
            method: 'DELETE',
            url: `http://localhost:8080/products/${productId}`,
            failOnStatusCode: false
          });
        });
      }
    };

    deleteProductAndCompositions(highValueProductId);
    deleteProductAndCompositions(lowValueProductId);

    // Delete the raw material.
    if (rawMaterialId) {
      cy.request({
        method: 'DELETE',
        url: `http://localhost:8080/raw-materials/${rawMaterialId}`,
        failOnStatusCode: false
      });
    }
  });

  it('should create materials, products, and verify dashboard order', () => {
    // Step 1: Create a new Raw Material
    cy.visit('/raw-materials');
    cy.get('input[placeholder="e.g. MAT001"]').type(rawMaterial.code);
    cy.get('input[placeholder="e.g. Steel, Plastic"]').type(rawMaterial.name);
    cy.get('input[placeholder="0"]').type(rawMaterial.stock);

    cy.intercept('POST', '/raw-materials').as('createRawMaterial');
    cy.contains('button', 'Add').click();
    cy.wait('@createRawMaterial').then((interception) => {
      rawMaterialId = interception.response?.body.id;
    });

    // Verify it was created
    cy.contains('td', rawMaterial.name).should('be.visible');

    // Step 2: Create a High-Value Product using the new material
    cy.visit('/products');
    cy.contains('button', 'New Product').click();

    cy.get('input[placeholder="e.g. PROD001"]').type(highValueProduct.code);
    cy.get('input[placeholder="Product Name"]').type(highValueProduct.name);
    cy.get('input[placeholder="0.00"]').type(highValueProduct.value);

    cy.contains('button', 'Add Material').click();
    // The select option text is dynamic, so we find it by its content
    cy.get('select').select(`${rawMaterial.name} (Stock: ${rawMaterial.stock})`);
    cy.get('input[placeholder="Qty"]').clear().type(highValueProduct.compositionQty);

    cy.intercept('POST', '/products').as('createProduct');
    cy.intercept('POST', '/product-compositions').as('createComposition');
    cy.contains('button', 'Save Product').click();
    cy.wait('@createProduct').then((interception) => {
      highValueProductId = interception.response?.body.id;
    });

    // Verify it was created
    cy.contains('td', highValueProduct.name).should('be.visible');

    // Step 3: Create a Low-Value Product using the same material
    cy.visit('/products');
    cy.contains('button', 'New Product').click();

    cy.get('input[placeholder="e.g. PROD001"]').type(lowValueProduct.code);
    cy.get('input[placeholder="Product Name"]').type(lowValueProduct.name);
    cy.get('input[placeholder="0.00"]').type(lowValueProduct.value);

    cy.contains('button', 'Add Material').click();
    cy.get('select').select(`${rawMaterial.name} (Stock: ${rawMaterial.stock})`);
    cy.get('input[placeholder="Qty"]').clear().type(lowValueProduct.compositionQty);

    cy.intercept('POST', '/products').as('createProduct2');
    cy.intercept('POST', '/product-compositions').as('createComposition2');
    cy.contains('button', 'Save Product').click();
    cy.wait('@createProduct2').then((interception) => {
      lowValueProductId = interception.response?.body.id;
    });

    // Verify it was created
    cy.contains('td', lowValueProduct.name).should('be.visible');

    // Step 4: Verify the Dashboard order
    cy.visit('/');
    cy.intercept('GET', '/dashboard').as('getDashboard');
    cy.wait('@getDashboard');

    // It finds the specific rows for our test products
    // and checks their relative positions, ignoring any other data in the table.
    cy.contains('tbody tr', highValueProduct.name).invoke('index').as('highValueIndex');
    cy.contains('tbody tr', lowValueProduct.name).invoke('index').as('lowValueIndex');

    // Assert that the high-value product's index is less than the low-value one.
    cy.get('@highValueIndex').then(highIndex => {
      cy.get('@lowValueIndex').then(lowIndex => {
        expect(highIndex).to.be.lessThan(Number(lowIndex), 'High-value product should be' +
            ' ranked higher (have a lower index)');
      });
    });
  });
});