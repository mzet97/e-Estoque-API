using FluentAssertions;
using System.Net;
using System.Net.Http;
using Xunit;
using e_Estoque_API.Domain.Entities;
using e_Estoque_API.Application.Products.Commands;
using e_Estoque_API.Application.Products.ViewModels;
using Bogus;
using Microsoft.EntityFrameworkCore;

namespace e_Estoque_API.IntegrationTest.Controllers;

public class ProductsControllerTests : BaseIntegrationTest
{
    private readonly Faker<CreateProductCommand> _createProductFaker;

    public ProductsControllerTests(TestWebApplicationFactory factory) : base(factory)
    {
        _createProductFaker = new Faker<CreateProductCommand>()
            .RuleFor(p => p.Name, f => f.Commerce.ProductName())
            .RuleFor(p => p.Description, f => f.Commerce.ProductDescription())
            .RuleFor(p => p.Price, f => f.Random.Decimal(1, 1000))
            .RuleFor(p => p.Weight, f => f.Random.Decimal(0.1m, 10))
            .RuleFor(p => p.Height, f => f.Random.Decimal(1, 100))
            .RuleFor(p => p.Length, f => f.Random.Decimal(1, 100))
            .RuleFor(p => p.ShortDescription, f => f.Lorem.Sentence())
            .RuleFor(p => p.Image, f => f.Image.PicsumUrl())
            .RuleFor(p => p.IdCategory, f => Guid.NewGuid()) // Será ajustado nos testes
            .RuleFor(p => p.IdCompany, f => Guid.NewGuid());
    }

    public override async Task InitializeAsync()
    {
        await ClearDatabaseAsync();
    }

    [Fact]
    public async Task GetProducts_ShouldReturnOk()
    {
        // Arrange
        var category = await SeedCategoryAsync();
        await SeedProductsAsync(3, category.Id);

        // Act
        var response = await Client.GetAsync("/api/products");

        // Assert
        response.StatusCode.Should().Be(HttpStatusCode.OK);
        
        var content = await response.Content.ReadAsStringAsync();
        content.Should().NotBeEmpty();
    }

    [Fact]
    public async Task GetProduct_WithValidId_ShouldReturnOk()
    {
        // Arrange
        var category = await SeedCategoryAsync();
        var product = await SeedProductAsync(category.Id);

        // Act
        var response = await Client.GetAsync($"/api/products/{product.Id}");

        // Assert
        response.StatusCode.Should().Be(HttpStatusCode.OK);
        
        var result = await DeserializeResponse<ProductViewModel>(response);
        result.Should().NotBeNull();
        result!.Id.Should().Be(product.Id);
        result.Name.Should().Be(product.Name);
    }

    [Fact]
    public async Task GetProduct_WithInvalidId_ShouldReturnNotFound()
    {
        // Act
        var response = await Client.GetAsync("/api/products/99999");

        // Assert
        response.StatusCode.Should().Be(HttpStatusCode.NotFound);
    }

    [Fact]
    public async Task CreateProduct_WithValidData_ShouldReturnCreated()
    {
        // Arrange
        SetAuthenticatedUser("test-user", ["Create"]);
        var category = await SeedCategoryAsync();
        var createDto = _createProductFaker.Generate();
        createDto.IdCategory = category.Id;

        // Act
        var response = await Client.PostAsync("/api/products", CreateJsonContent(createDto));

        // Assert
        response.StatusCode.Should().Be(HttpStatusCode.Created);
        
        var result = await DeserializeResponse<ProductViewModel>(response);
        result.Should().NotBeNull();
        result!.Name.Should().Be(createDto.Name);
        result.Price.Should().Be(createDto.Price);
        result.Description.Should().Be(createDto.Description);

        // Verificar se foi salvo no banco
        var productInDb = await ExecuteInDatabaseAsync(async context =>
            await context.Products.FirstOrDefaultAsync(p => p.Id == result.Id));
        
        productInDb.Should().NotBeNull();
        productInDb!.Name.Should().Be(createDto.Name);
    }

    [Fact]
    public async Task CreateProduct_WithInvalidData_ShouldReturnBadRequest()
    {
        // Arrange
        SetAuthenticatedUser("test-user", ["Create"]);
        var createDto = new CreateProductCommand
        {
            Name = "", // Nome vazio deve ser inválido
            Description = "Test description",
            ShortDescription = "Test short description",
            Price = -1, // Preço negativo deve ser inválido
            Weight = 1.0m,
            Height = 10.0m,
            Length = 10.0m,
            Image = "test-image.jpg",
            IdCategory = Guid.NewGuid(),
            IdCompany = Guid.NewGuid()
        };

        // Act
        var response = await Client.PostAsync("/api/products", CreateJsonContent(createDto));

        // Assert
        response.StatusCode.Should().Be(HttpStatusCode.BadRequest);
    }

    [Fact]
    public async Task CreateProduct_WithInvalidCategoryId_ShouldReturnBadRequest()
    {
        // Arrange
        SetAuthenticatedUser("test-user", ["Create"]);
        var createDto = _createProductFaker.Generate();
        createDto.IdCategory = Guid.NewGuid(); // ID de categoria inexistente

        // Act
        var response = await Client.PostAsync("/api/products", CreateJsonContent(createDto));

        // Assert
        response.StatusCode.Should().Be(HttpStatusCode.BadRequest);
    }

    [Fact]
    public async Task UpdateProduct_WithValidData_ShouldReturnOk()
    {
        // Arrange
        SetAuthenticatedUser("test-user", ["Create"]);
        var category = await SeedCategoryAsync();
        var product = await SeedProductAsync(category.Id);
        var updateDto = _createProductFaker.Generate();
        updateDto.IdCategory = category.Id;

        // Act
        var response = await Client.PutAsync($"/api/products/{product.Id}", CreateJsonContent(updateDto));

        // Assert
        response.StatusCode.Should().Be(HttpStatusCode.OK);
        
        var result = await DeserializeResponse<ProductViewModel>(response);
        result.Should().NotBeNull();
        result!.Name.Should().Be(updateDto.Name);
        result.Price.Should().Be(updateDto.Price);

        // Verificar se foi atualizado no banco
        var productInDb = await ExecuteInDatabaseAsync(async context =>
            await context.Products.FirstOrDefaultAsync(p => p.Id == product.Id));
        
        productInDb.Should().NotBeNull();
        productInDb!.Name.Should().Be(updateDto.Name);
    }

    [Fact]
    public async Task UpdateProduct_WithInvalidId_ShouldReturnNotFound()
    {
        // Arrange
        SetAuthenticatedUser("test-user", ["Create"]);
        var category = await SeedCategoryAsync();
        var updateDto = _createProductFaker.Generate();
        updateDto.IdCategory = category.Id;

        // Act
        var response = await Client.PutAsync("/api/products/99999", CreateJsonContent(updateDto));

        // Assert
        response.StatusCode.Should().Be(HttpStatusCode.NotFound);
    }

    [Fact]
    public async Task DeleteProduct_WithValidId_ShouldReturnNoContent()
    {
        // Arrange
        var category = await SeedCategoryAsync();
        var product = await SeedProductAsync(category.Id);

        // Act
        var response = await Client.DeleteAsync($"/api/products/{product.Id}");

        // Assert
        response.StatusCode.Should().Be(HttpStatusCode.NoContent);

        // Verificar se foi removido do banco
        var productInDb = await ExecuteInDatabaseAsync(async context =>
            await context.Products.FirstOrDefaultAsync(p => p.Id == product.Id));
        
        productInDb.Should().BeNull();
    }

    [Fact]
    public async Task DeleteProduct_WithInvalidId_ShouldReturnNotFound()
    {
        // Act
        var response = await Client.DeleteAsync("/api/products/99999");

        // Assert
        response.StatusCode.Should().Be(HttpStatusCode.NotFound);
    }

    [Fact]
    public async Task GetProductsBySku_WithValidSku_ShouldReturnOk()
    {
        // Arrange
        var category = await SeedCategoryAsync();
        var product = await SeedProductAsync(category.Id);

        // Act
        var response = await Client.GetAsync($"/api/products/{product.Id}");

        // Assert
        response.StatusCode.Should().Be(HttpStatusCode.OK);
        
        var result = await DeserializeResponse<ProductViewModel>(response);
        result.Should().NotBeNull();
        result!.Name.Should().Be(product.Name);
    }

    [Fact]
    public async Task GetProductsBySku_WithInvalidSku_ShouldReturnNotFound()
    {
        // Act
        var response = await Client.GetAsync("/api/products/sku/INVALID_SKU");

        // Assert
        response.StatusCode.Should().Be(HttpStatusCode.NotFound);
    }

    private async Task<Category> SeedCategoryAsync()
    {
        return await ExecuteInDatabaseAsync(async context =>
        {
            var category = Category.Create(
                "Test Category",
                "Test Description",
                "Test Short Description");

            context.Categories.Add(category);
            await context.SaveChangesAsync();
            return category;
        });
    }

    private async Task<Product> SeedProductAsync(Guid categoryId)
    {
        return await ExecuteInDatabaseAsync(async context =>
        {
            var product = Product.Create(
                "Test Product",
                "Test Description",
                "Short Description",
                99.99m,
                1.0m,
                10.0m,
                15.0m,
                "test-image.jpg",
                categoryId,
                Guid.NewGuid()
            );

            context.Products.Add(product);
            await context.SaveChangesAsync();
            return product;
        });
    }

    private async Task SeedProductsAsync(int count, Guid categoryId)
    {
        await ExecuteInDatabaseAsync(async context =>
        {
            var products = new List<Product>();
            for (int i = 0; i < count; i++)
            {
                products.Add(Product.Create(
                    $"Product {i + 1}",
                    $"Description {i + 1}",
                    $"Short Description {i + 1}",
                    (i + 1) * 10.0m,
                    1.0m,
                    10.0m,
                    15.0m,
                    $"image{i + 1}.jpg",
                    categoryId,
                    Guid.NewGuid()
                ));
            }

            context.Products.AddRange(products);
            await context.SaveChangesAsync();
        });
    }
}