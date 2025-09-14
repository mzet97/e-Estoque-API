using Microsoft.Extensions.DependencyInjection;
using System.Net.Http;
using Xunit;
using e_Estoque_API.Infrastructure.Persistence;
using Microsoft.EntityFrameworkCore;
using Newtonsoft.Json;
using System.Text;
using Microsoft.AspNetCore.Authentication;
using System.Security.Claims;
using Microsoft.Extensions.Logging;
using Microsoft.Extensions.Options;

namespace e_Estoque_API.IntegrationTest;

public abstract class BaseIntegrationTest : IClassFixture<TestWebApplicationFactory>, IAsyncLifetime
{
    protected readonly TestWebApplicationFactory Factory;
    protected readonly HttpClient Client;
    protected readonly EstoqueDbContext DbContext;

    protected BaseIntegrationTest(TestWebApplicationFactory factory)
    {
        Factory = factory;
        Client = factory.CreateClient();
        
        var scope = factory.Services.CreateScope();
        DbContext = scope.ServiceProvider.GetRequiredService<EstoqueDbContext>();
    }

    public virtual Task InitializeAsync() => Task.CompletedTask;

    public virtual async Task DisposeAsync()
    {
        await DbContext.DisposeAsync();
        Client.Dispose();
    }

    protected static StringContent CreateJsonContent(object obj)
    {
        var json = JsonConvert.SerializeObject(obj);
        return new StringContent(json, Encoding.UTF8, "application/json");
    }

    protected static async Task<T?> DeserializeResponse<T>(HttpResponseMessage response)
    {
        var content = await response.Content.ReadAsStringAsync();
        return JsonConvert.DeserializeObject<T>(content);
    }

    protected async Task<T> ExecuteInDatabaseAsync<T>(Func<EstoqueDbContext, Task<T>> func)
    {
        using var scope = Factory.Services.CreateScope();
        var context = scope.ServiceProvider.GetRequiredService<EstoqueDbContext>();
        return await func(context);
    }

    protected async Task ExecuteInDatabaseAsync(Func<EstoqueDbContext, Task> func)
    {
        using var scope = Factory.Services.CreateScope();
        var context = scope.ServiceProvider.GetRequiredService<EstoqueDbContext>();
        
        // Garante que o banco seja criado antes de executar a função
        await context.Database.EnsureCreatedAsync();
        
        await func(context);
    }

    protected void SetAuthenticatedUser(string userId = "test-user", string[]? roles = null)
    {
        roles ??= ["User"];
        
        var claims = new List<Claim>
        {
            new(ClaimTypes.NameIdentifier, userId),
            new(ClaimTypes.Name, "Test User"),
            new("preferred_username", "testuser"),
            new("sub", userId),
            new("email", "test@example.com")
        };
        
        foreach (var role in roles)
        {
            claims.Add(new Claim(ClaimTypes.Role, role));
        }

        var identity = new ClaimsIdentity(claims, "Test");
        var principal = new ClaimsPrincipal(identity);
        
        // Adiciona o header de autorização simulando um token JWT
        Client.DefaultRequestHeaders.Authorization = new System.Net.Http.Headers.AuthenticationHeaderValue("Bearer", "test-token");
    }

    protected async Task ClearDatabaseAsync()
    {
        await ExecuteInDatabaseAsync(async context =>
        {
            // Garante que o banco seja criado
            await context.Database.EnsureCreatedAsync();
            
            // Remove todos os dados de teste de forma segura
            var tablesToClear = new[] { "Sales", "Inventories", "Products", "Categories", "Customers", "Companies", "Taxes" };
            
            foreach (var table in tablesToClear)
            {
                try
                {
                    await context.Database.ExecuteSqlRawAsync($"DELETE FROM {table}");
                }
                catch
                {
                    // Tabela pode não existir, ignora o erro
                }
            }
        });
    }
}