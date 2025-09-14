using Microsoft.Extensions.DependencyInjection;
using Xunit;
using e_Estoque_API.Infrastructure.Persistence;
using e_Estoque_API.Core.Entities;
using Microsoft.EntityFrameworkCore;

namespace e_Estoque_API.IntegrationTest;

public class CategorySeedTest : BaseIntegrationTest
{
    public CategorySeedTest(TestWebApplicationFactory factory) : base(factory)
    {
    }

    [Fact]
    public async Task CanCreateCategory_DirectlyInContext()
    {
        // Arrange & Act
        await ExecuteInDatabaseAsync(async context =>
        {
            var category = Category.Create(
                "Test Category",
                "Test Description",
                "Test Short Description");

            context.Categories.Add(category);
            await context.SaveChangesAsync();

            // Verify it was saved
            var savedCategory = await context.Categories
                .FirstOrDefaultAsync(c => c.Id == category.Id);
            
            Assert.NotNull(savedCategory);
            Assert.Equal("Test Category", savedCategory.Name);
        });
    }

    [Fact]
    public async Task CanSeedMultipleCategories()
    {
        // Arrange & Act
        await ExecuteInDatabaseAsync(async context =>
        {
            var categories = new List<Category>();
            for (int i = 0; i < 3; i++)
            {
                categories.Add(Category.Create(
                    $"Category {i + 1}",
                    $"Description {i + 1}",
                    $"Short Description {i + 1}"));
            }

            context.Categories.AddRange(categories);
            await context.SaveChangesAsync();

            // Verify they were saved
            var count = await context.Categories.CountAsync();
            Assert.Equal(3, count);
        });
    }
}