using System.Net;
using Xunit;
using Xunit.Abstractions;
using e_Estoque_API.Core.Entities;

namespace e_Estoque_API.IntegrationTest.Controllers;

public class DebugCategoryTest : BaseIntegrationTest
{
    private readonly ITestOutputHelper _output;

    public DebugCategoryTest(TestWebApplicationFactory factory, ITestOutputHelper output) : base(factory)
    {
        _output = output;
    }

    [Fact]
    public async Task Debug_GetCategory_WithRandomId()
    {
        // Arrange
        var randomId = Guid.NewGuid();
        _output.WriteLine($"Testing with ID: {randomId}");

        // Act
        var response = await Client.GetAsync($"/api/categories/{randomId}");
        var content = await response.Content.ReadAsStringAsync();
        
        // Debug output
        _output.WriteLine($"Status Code: {(int)response.StatusCode} ({response.StatusCode})");
        _output.WriteLine($"Response Content: {content}");
        _output.WriteLine($"Response Headers: {string.Join(", ", response.Headers.Select(h => $"{h.Key}: {string.Join(", ", h.Value)}"))}");
        
        // Force the test to fail so we can see the output
        Assert.True(false, $"Status: {response.StatusCode}, Content: {content}");
    }

    [Fact]
    public async Task Debug_GetCategory_WithSeededCategory()
    {
        // Arrange
        var category = await SeedCategoryAsync();
        _output.WriteLine($"Seeded category ID: {category.Id}");

        // Act
        var response = await Client.GetAsync($"/api/categories/{category.Id}");
        var content = await response.Content.ReadAsStringAsync();
        
        // Debug output
        _output.WriteLine($"Status Code: {response.StatusCode}");
        _output.WriteLine($"Response Content: {content}");
        
        // This test is just for debugging
        Assert.True(response.StatusCode == HttpStatusCode.OK || response.StatusCode == HttpStatusCode.InternalServerError);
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
}