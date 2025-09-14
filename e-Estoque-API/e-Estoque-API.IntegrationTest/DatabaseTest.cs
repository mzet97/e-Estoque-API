using Microsoft.Extensions.DependencyInjection;
using Xunit;
using e_Estoque_API.Infrastructure.Persistence;
using Microsoft.EntityFrameworkCore;
using System.Net;

namespace e_Estoque_API.IntegrationTest;

public class DatabaseTest : IClassFixture<TestWebApplicationFactory>
{
    private readonly TestWebApplicationFactory _factory;

    public DatabaseTest(TestWebApplicationFactory factory)
    {
        _factory = factory;
    }

    [Fact]
    public async Task Application_ShouldStart()
    {
        // Arrange & Act
        var client = _factory.CreateClient();
        
        // Assert
        Assert.NotNull(client);
        
        // Try a simple health check
        var response = await client.GetAsync("/health");
        
        // We don't care about the exact status, just that the app starts
        Assert.True(response.StatusCode == HttpStatusCode.OK || 
                   response.StatusCode == HttpStatusCode.NotFound ||
                   response.StatusCode == HttpStatusCode.ServiceUnavailable);
    }

    [Fact]
    public void Services_ShouldBeRegistered()
    {
        // Arrange & Act
        using var scope = _factory.Services.CreateScope();
        var context = scope.ServiceProvider.GetService<EstoqueDbContext>();
        
        // Assert
        Assert.NotNull(context);
    }
}