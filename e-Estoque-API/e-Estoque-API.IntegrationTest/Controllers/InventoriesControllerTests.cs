using FluentAssertions;
using System.Net;
using System.Net.Http;
using Xunit;
using e_Estoque_API.Domain.Entities;
using e_Estoque_API.Application.Inventories.Commands;
using e_Estoque_API.Application.Inventories.ViewModels;
using Bogus;
using Microsoft.EntityFrameworkCore;

namespace e_Estoque_API.IntegrationTest.Controllers;

public class InventoriesControllerTests : BaseIntegrationTest
{
    private readonly Faker<CreateInventoryCommand> _createInventoryFaker;

    public InventoriesControllerTests(TestWebApplicationFactory factory) : base(factory)
    {
        _createInventoryFaker = new Faker<CreateInventoryCommand>()
            .RuleFor(i => i.IdProduct, f => Guid.NewGuid()) // Será ajustado nos testes
            .RuleFor(i => i.Quantity, f => f.Random.Int(1, 1000))
            .RuleFor(i => i.DateOrder, f => f.Date.Recent());
    }

    public override async Task InitializeAsync()
    {
        await ClearDatabaseAsync();
    }

    [Fact]
    public async Task GetInventories_ShouldReturnOk()
    {
        // Arrange
        var (category, product) = await SeedCategoryAndProductAsync();
        await SeedInventoriesAsync(3, product.Id);

        // Act
        var response = await Client.GetAsync("/api/inventories");

        // Assert
        response.StatusCode.Should().Be(HttpStatusCode.OK);
        
        var content = await response.Content.ReadAsStringAsync();
        content.Should().NotBeEmpty();
    }

    [Fact]
    public async Task GetInventory_WithValidId_ShouldReturnOk()
    {
        // Arrange
        var (category, product) = await SeedCategoryAndProductAsync();
        var inventory = await SeedInventoryAsync(product.Id);

        // Act
        var response = await Client.GetAsync($"/api/inventories/{inventory.Id}");

        // Assert
        response.StatusCode.Should().Be(HttpStatusCode.OK);
        
        var result = await DeserializeResponse<InventoryViewModel>(response);
        result.Should().NotBeNull();
        result!.Id.Should().Be(inventory.Id);
        result.IdProduct.Should().Be(inventory.IdProduct);
    }

    [Fact]
    public async Task GetInventory_WithInvalidId_ShouldReturnNotFound()
    {
        // Act
        var response = await Client.GetAsync("/api/inventories/99999");

        // Assert
        response.StatusCode.Should().Be(HttpStatusCode.NotFound);
    }

    [Fact]
    public async Task CreateInventory_WithValidData_ShouldReturnCreated()
    {
        // Arrange
        SetAuthenticatedUser("test-user", ["Create"]);
        var (category, product) = await SeedCategoryAndProductAsync();
        var createDto = _createInventoryFaker.Generate();
        createDto.IdProduct = product.Id;

        // Act
        var response = await Client.PostAsync("/api/inventories", CreateJsonContent(createDto));

        // Assert
        response.StatusCode.Should().Be(HttpStatusCode.Created);
        
        var result = await DeserializeResponse<InventoryViewModel>(response);
        result.Should().NotBeNull();
        result!.IdProduct.Should().Be(createDto.IdProduct);
        result.Quantity.Should().Be(createDto.Quantity);

        // Verificar se foi salvo no banco
        var inventoryInDb = await ExecuteInDatabaseAsync(async context =>
            await context.inventories.FirstOrDefaultAsync(i => i.Id == result.Id));
        
        inventoryInDb.Should().NotBeNull();
        inventoryInDb!.IdProduct.Should().Be(createDto.IdProduct);
    }

    [Fact]
    public async Task CreateInventory_WithInvalidData_ShouldReturnBadRequest()
    {
        // Arrange
        SetAuthenticatedUser("test-user", ["Create"]);
        var createDto = new CreateInventoryCommand
        {
            IdProduct = Guid.NewGuid(), // ID de produto inexistente
            Quantity = -1, // Quantidade negativa deve ser inválida
            DateOrder = DateTime.UtcNow
        };

        // Act
        var response = await Client.PostAsync("/api/inventories", CreateJsonContent(createDto));

        // Assert
        response.StatusCode.Should().Be(HttpStatusCode.BadRequest);
    }

    [Fact]
    public async Task UpdateInventory_WithValidData_ShouldReturnOk()
    {
        // Arrange
        SetAuthenticatedUser("test-user", ["Create"]);
        var (category, product) = await SeedCategoryAndProductAsync();
        var inventory = await SeedInventoryAsync(product.Id);
        var updateDto = _createInventoryFaker.Generate();
        updateDto.IdProduct = product.Id;

        // Act
        var response = await Client.PutAsync($"/api/inventories/{inventory.Id}", CreateJsonContent(updateDto));

        // Assert
        response.StatusCode.Should().Be(HttpStatusCode.OK);
        
        var result = await DeserializeResponse<InventoryViewModel>(response);
        result.Should().NotBeNull();
        result!.Quantity.Should().Be(updateDto.Quantity);

        // Verificar se foi atualizado no banco
        var inventoryInDb = await ExecuteInDatabaseAsync(async context =>
            await context.inventories.FirstOrDefaultAsync(i => i.Id == inventory.Id));
        
        inventoryInDb.Should().NotBeNull();
        inventoryInDb!.Quantity.Should().Be(updateDto.Quantity);
    }

    [Fact]
    public async Task UpdateInventory_WithInvalidId_ShouldReturnNotFound()
    {
        // Arrange
        SetAuthenticatedUser("test-user", ["Create"]);
        var updateDto = _createInventoryFaker.Generate();

        // Act
        var response = await Client.PutAsync("/api/inventories/99999", CreateJsonContent(updateDto));

        // Assert
        response.StatusCode.Should().Be(HttpStatusCode.NotFound);
    }

    [Fact]
    public async Task DeleteInventory_WithValidId_ShouldReturnNoContent()
    {
        // Arrange
        SetAuthenticatedUser("test-user", ["Create"]);
        var (category, product) = await SeedCategoryAndProductAsync();
        var inventory = await SeedInventoryAsync(product.Id);

        // Act
        var response = await Client.DeleteAsync($"/api/inventories/{inventory.Id}");

        // Assert
        response.StatusCode.Should().Be(HttpStatusCode.NoContent);

        // Verificar se foi removido do banco
        var inventoryInDb = await ExecuteInDatabaseAsync(async context =>
            await context.inventories.FirstOrDefaultAsync(i => i.Id == inventory.Id));
        
        inventoryInDb.Should().BeNull();
    }

    [Fact]
    public async Task DeleteInventory_WithInvalidId_ShouldReturnNotFound()
    {
        // Arrange
        SetAuthenticatedUser("test-user", ["Create"]);
        
        // Act
        var response = await Client.DeleteAsync("/api/inventories/99999");

        // Assert
        response.StatusCode.Should().Be(HttpStatusCode.NotFound);
    }

    [Fact]
    public async Task GetInventoryByProduct_WithValidProductId_ShouldReturnOk()
    {
        // Arrange
        var (category, product) = await SeedCategoryAndProductAsync();
        var inventory = await SeedInventoryAsync(product.Id);

        // Act
        var response = await Client.GetAsync($"/api/inventories/product/{product.Id}");

        // Assert
        response.StatusCode.Should().Be(HttpStatusCode.OK);
        
        var result = await DeserializeResponse<InventoryViewModel>(response);
        result.Should().NotBeNull();
        result!.IdProduct.Should().Be(product.Id);
    }

    [Fact]
    public async Task GetInventoryByProduct_WithInvalidProductId_ShouldReturnNotFound()
    {
        // Act
        var response = await Client.GetAsync("/api/inventories/product/99999");

        // Assert
        response.StatusCode.Should().Be(HttpStatusCode.NotFound);
    }

    [Fact]
    public async Task GetLowStockInventories_ShouldReturnOk()
    {
        // Arrange
        var (category, product) = await SeedCategoryAndProductAsync();
        await SeedLowStockInventoryAsync(product.Id);

        // Act
        var response = await Client.GetAsync("/api/inventories/low-stock");

        // Assert
        response.StatusCode.Should().Be(HttpStatusCode.OK);
        
        var content = await response.Content.ReadAsStringAsync();
        content.Should().NotBeEmpty();
    }

    [Fact]
    public async Task AdjustStock_WithValidData_ShouldReturnOk()
    {
        // Arrange
        SetAuthenticatedUser("test-user", ["Create"]);
        var (category, product) = await SeedCategoryAndProductAsync();
        var inventory = await SeedInventoryAsync(product.Id);
        var adjustmentDto = new { Quantity = 50, Reason = "Test adjustment", Type = "IN" };

        // Act
        var response = await Client.PostAsync($"/api/inventories/{inventory.Id}/adjust", CreateJsonContent(adjustmentDto));

        // Assert
        response.StatusCode.Should().Be(HttpStatusCode.OK);
        
        // Verificar se o estoque foi ajustado
        var inventoryInDb = await ExecuteInDatabaseAsync(async context =>
            await context.inventories.FirstOrDefaultAsync(i => i.Id == inventory.Id));
        
        inventoryInDb.Should().NotBeNull();
        // A quantidade deve ter sido ajustada conforme o tipo
    }

    private async Task<(Category category, Product product)> SeedCategoryAndProductAsync()
    {
        return await ExecuteInDatabaseAsync(async context =>
        {
            var category = Category.Create(
                "Test Category",
                "Test Description",
                "Test Short Description");

            context.Categories.Add(category);
            await context.SaveChangesAsync();

            var product = Product.Create(
                "Test Product",
                "Test Description",
                "Short Description",
                99.99m,
                1.0m,
                10.0m,
                15.0m,
                "test-image.jpg",
                category.Id,
                Guid.NewGuid());

            context.Products.Add(product);
            await context.SaveChangesAsync();

            return (category, product);
        });
    }

    private async Task<Inventory> SeedInventoryAsync(Guid productId)
    {
        return await ExecuteInDatabaseAsync(async context =>
        {
            var inventory = Inventory.Create(
                100,
                DateTime.UtcNow,
                productId
            );

            context.inventories.Add(inventory);
            await context.SaveChangesAsync();
            return inventory;
        });
    }

    private async Task<Inventory> SeedLowStockInventoryAsync(Guid productId)
    {
        return await ExecuteInDatabaseAsync(async context =>
        {
            var inventory = Inventory.Create(
                5,
                DateTime.UtcNow,
                productId
            );

            context.inventories.Add(inventory);
            await context.SaveChangesAsync();
            return inventory;
        });
    }

    private async Task SeedInventoriesAsync(int count, Guid productId)
    {
        await ExecuteInDatabaseAsync(async context =>
        {
            var inventories = new List<Inventory>();
            for (int i = 0; i < count; i++)
            {
                inventories.Add(Inventory.Create(
                    (i + 1) * 10,
                    DateTime.UtcNow,
                    productId
                ));
            }

            context.inventories.AddRange(inventories);
            await context.SaveChangesAsync();
        });
    }
}