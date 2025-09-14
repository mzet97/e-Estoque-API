using FluentAssertions;
using System.Net;
using System.Net.Http;
using Xunit;
using e_Estoque_API.Domain.Entities;
using e_Estoque_API.Application.Categories.Commands;
using e_Estoque_API.Application.Categories.ViewModels;
using e_Estoque_API.Core.Models;
using Bogus;
using Microsoft.EntityFrameworkCore;
using e_Estoque_API.Infrastructure.Persistence;
using Microsoft.Extensions.DependencyInjection;

namespace e_Estoque_API.IntegrationTest.Controllers;

public class CategoriesControllerTests : BaseIntegrationTest
{
    private readonly Faker<CreateCategoryCommand> _createCategoryFaker;
    private readonly Faker<UpdateCategoryCommand> _updateCategoryFaker;

    public CategoriesControllerTests(TestWebApplicationFactory factory) : base(factory)
    {
        _createCategoryFaker = new Faker<CreateCategoryCommand>()
            .RuleFor(c => c.Name, f => f.Commerce.Categories(1).First())
            .RuleFor(c => c.Description, f => f.Lorem.Sentence())
            .RuleFor(c => c.ShortDescription, f => f.Lorem.Word());

        _updateCategoryFaker = new Faker<UpdateCategoryCommand>()
            .CustomInstantiator(f => new UpdateCategoryCommand(
                Guid.NewGuid(),
                f.Commerce.Categories(1).First(),
                f.Lorem.Sentence(),
                f.Lorem.Paragraph()
            ));
    }

    public override async Task InitializeAsync()
    {
        // Garante que o banco seja criado sem tentar limpar dados
        using var scope = Factory.Services.CreateScope();
        var context = scope.ServiceProvider.GetRequiredService<EstoqueDbContext>();
        await context.Database.EnsureCreatedAsync();
    }

    [Fact]
    public async Task GetCategories_ShouldReturnOk()
    {
        // Arrange
        await SeedCategoriesAsync(3);

        // Act
        var response = await Client.GetAsync("/api/categories");

        // Assert
        response.StatusCode.Should().Be(HttpStatusCode.OK);
        
        var content = await response.Content.ReadAsStringAsync();
        content.Should().NotBeEmpty();
    }

    [Fact]
    public async Task GetCategory_WithValidId_ShouldReturnOk()
    {
        // Arrange
        var category = await SeedCategoryAsync();

        // Act
        var response = await Client.GetAsync($"/api/categories/{category.Id}");

        // Assert
        response.StatusCode.Should().Be(HttpStatusCode.OK);
        
        var baseResult = await DeserializeResponse<BaseResult<CategoryViewModel>>(response);
        baseResult.Should().NotBeNull();
        baseResult!.Data.Should().NotBeNull();
        baseResult.Data.Id.Should().Be(category.Id);
        baseResult.Data.Name.Should().Be(category.Name);
    }

    [Fact]
    public async Task GetCategory_WithInvalidId_ShouldReturnNotFound()
    {
        // Act
        var response = await Client.GetAsync("/api/categories/99999");

        // Assert
        response.StatusCode.Should().Be(HttpStatusCode.NotFound);
    }

    [Fact]
    public async Task CreateCategory_WithValidData_ShouldReturnCreated()
    {
        // Arrange
        SetAuthenticatedUser("test-user", ["Create"]);
        var createDto = _createCategoryFaker.Generate();

        // Act
        var response = await Client.PostAsync("/api/categories", CreateJsonContent(createDto));

        response.StatusCode.Should().Be(HttpStatusCode.Created);
        
        var baseResult = await DeserializeResponse<BaseResult<CategoryViewModel>>(response);
        baseResult.Should().NotBeNull();
        baseResult!.Data.Should().NotBeNull();
        baseResult.Data.Name.Should().Be(createDto.Name);
        baseResult.Data.Description.Should().Be(createDto.Description);

        // Verificar se foi salvo no banco
        var categoryInDb = await ExecuteInDatabaseAsync(async context =>
            await context.Categories.FirstOrDefaultAsync(c => c.Id == baseResult.Data.Id));
        
        categoryInDb.Should().NotBeNull();
        categoryInDb!.Name.Should().Be(createDto.Name);
    }

    [Fact]
    public async Task CreateCategory_WithInvalidData_ShouldReturnBadRequest()
    {
        // Arrange
        var createDto = new CreateCategoryCommand
        {
            Name = "", // Nome vazio deve ser inválido
            Description = "Test description"
        };

        // Act
        var response = await Client.PostAsync("/api/categories", CreateJsonContent(createDto));

        // Assert
        response.StatusCode.Should().Be(HttpStatusCode.BadRequest);
    }

    [Fact]
    public async Task UpdateCategory_WithValidData_ShouldReturnOk()
    {
        // Arrange
        SetAuthenticatedUser("test-user", ["Create"]);
        var category = await SeedCategoryAsync();
        var updateDto = new UpdateCategoryCommand(
            category.Id,
            _updateCategoryFaker.Generate().Name,
            _updateCategoryFaker.Generate().ShortDescription,
            _updateCategoryFaker.Generate().Description
        );

        // Act
        var response = await Client.PutAsync($"/api/categories/{category.Id}", CreateJsonContent(updateDto));

        // Assert
        response.StatusCode.Should().Be(HttpStatusCode.OK);
        
        var baseResult = await DeserializeResponse<BaseResult<CategoryViewModel>>(response);
        baseResult.Should().NotBeNull();
        baseResult!.Data.Should().NotBeNull();
        baseResult.Data.Name.Should().Be(updateDto.Name);
        baseResult.Data.Description.Should().Be(updateDto.Description);

        // Verificar se foi atualizado no banco
        var categoryInDb = await ExecuteInDatabaseAsync(async context =>
            await context.Categories.FirstOrDefaultAsync(c => c.Id == category.Id));
        
        categoryInDb.Should().NotBeNull();
        categoryInDb!.Name.Should().Be(updateDto.Name);
    }

    [Fact]
    public async Task UpdateCategory_WithInvalidId_ShouldReturnNotFound()
    {
        // Arrange
        var updateDto = new UpdateCategoryCommand(
            Guid.NewGuid(),
            _updateCategoryFaker.Generate().Name,
            _updateCategoryFaker.Generate().ShortDescription,
            _updateCategoryFaker.Generate().Description
        );

        // Act
        var response = await Client.PutAsync("/api/categories/99999", CreateJsonContent(updateDto));

        // Assert
        response.StatusCode.Should().Be(HttpStatusCode.NotFound);
    }

    [Fact]
    public async Task DeleteCategory_WithValidId_ShouldReturnNoContent()
    {
        // Arrange
        var category = await SeedCategoryAsync();

        // Act
        var response = await Client.DeleteAsync($"/api/categories/{category.Id}");

        // Assert
        response.StatusCode.Should().Be(HttpStatusCode.NoContent);

        // Verificar se foi removido do banco
        var categoryInDb = await ExecuteInDatabaseAsync(async context =>
            await context.Categories.FirstOrDefaultAsync(c => c.Id == category.Id));
        
        categoryInDb.Should().BeNull();
    }

    [Fact]
    public async Task DeleteCategory_WithInvalidId_ShouldReturnNotFound()
    {
        // Act
        var response = await Client.DeleteAsync("/api/categories/99999");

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

    private async Task SeedCategoriesAsync(int count)
    {
        await ExecuteInDatabaseAsync(async context =>
        {
            var categories = new List<Category>();
            for (int i = 0; i < count; i++)
            {
                categories.Add(Category.Create(
                    $"Category {i + 1}",
                    $"Description {i + 1}",
                    $"Short Description {i + 1}"));
            }

            context.Categories.AddRange(categories);
            await context.SaveChangesAsync();
        });
    }
}