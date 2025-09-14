using Microsoft.AspNetCore.Hosting;
using Microsoft.AspNetCore.Mvc.Testing;
using Microsoft.EntityFrameworkCore;
using Microsoft.Extensions.DependencyInjection;
using Microsoft.Extensions.Logging;
using Microsoft.Extensions.Configuration;
using e_Estoque_API.API;
using e_Estoque_API.Infrastructure.Persistence;
using e_Estoque_API.Infrastructure.MessageBus;
using e_Estoque_API.Application.Auth.Commands;
using e_Estoque_API.Application.Auth.ViewModels;
using e_Estoque_API.IntegrationTest.Mocks;
using MediatR;

namespace e_Estoque_API.IntegrationTest;

public class TestWebApplicationFactory : WebApplicationFactory<Program>, IAsyncLifetime
{
    protected override void ConfigureWebHost(IWebHostBuilder builder)
    {
        builder.ConfigureServices(services =>
        {
            // Remove o contexto de banco existente e suas dependências
            var descriptors = services.Where(d => 
                d.ServiceType == typeof(DbContextOptions<EstoqueDbContext>) ||
                d.ServiceType == typeof(EstoqueDbContext) ||
                d.ImplementationType?.Name.Contains("EstoqueDbContext") == true)
                .ToList();
            
            foreach (var descriptor in descriptors)
            {
                services.Remove(descriptor);
            }

            // Remove dependências do RabbitMQ para testes
            var rabbitMqDescriptors = services.Where(d =>
                d.ServiceType.Name.Contains("RabbitMq") ||
                d.ServiceType.Name.Contains("MessageBus") ||
                d.ServiceType.Name.Contains("ProducerConnection") ||
                d.ImplementationType?.Name.Contains("RabbitMq") == true ||
                d.ImplementationType?.Name.Contains("MessageBus") == true)
                .ToList();

            foreach (var descriptor in rabbitMqDescriptors)
            {
                services.Remove(descriptor);
            }

            // Replace Keycloak authentication handlers with mock implementations
            var authHandlersToRemove = services.Where(d => 
                d.ServiceType == typeof(IRequestHandler<LoginUserCommand, TokenViewModel>) ||
                d.ServiceType == typeof(IRequestHandler<RefreshTokenCommand, TokenViewModel>) ||
                d.ServiceType == typeof(IRequestHandler<RegisterUserCommand, TokenViewModel>) ||
                d.ServiceType == typeof(IRequestHandler<SystemLoginCommand, TokenViewModel>)).ToList();

            foreach (var descriptor in authHandlersToRemove)
            {
                services.Remove(descriptor);
            }

            // Register mock authentication handlers
            services.AddTransient<IRequestHandler<LoginUserCommand, TokenViewModel>, MockLoginUserCommandHandler>();
            services.AddTransient<IRequestHandler<RefreshTokenCommand, TokenViewModel>, MockRefreshTokenCommandHandler>();
            services.AddTransient<IRequestHandler<RegisterUserCommand, TokenViewModel>, MockRegisterUserCommandHandler>();
            services.AddTransient<IRequestHandler<SystemLoginCommand, TokenViewModel>, MockSystemLoginCommandHandler>();

            // Register mock MessageBus client
            services.AddSingleton<IMessageBusClient, MockMessageBusClient>();

            // Adiciona o contexto de teste com SQLite em arquivo temporário
            var dbPath = Path.Combine(Path.GetTempPath(), $"test_db_{Guid.NewGuid()}.db");
            services.AddDbContext<EstoqueDbContext>(options =>
            {
                options.UseSqlite($"Data Source={dbPath}");
                options.EnableSensitiveDataLogging();
                options.LogTo(Console.WriteLine, LogLevel.Information);
            });

            // Configura logging para testes
            services.AddLogging(builder => builder.SetMinimumLevel(LogLevel.Information));
        });

        builder.UseEnvironment("Testing");
    }

    public async Task InitializeAsync()
    {
        using var scope = Services.CreateScope();
        var context = scope.ServiceProvider.GetRequiredService<EstoqueDbContext>();
        
        // Para SQLite em memória, usar EnsureCreated ao invés de Migrate
        await context.Database.OpenConnectionAsync();
        await context.Database.EnsureCreatedAsync();
        await SeedTestDataAsync(context);
    }

    public new async Task DisposeAsync()
    {
        using var scope = Services.CreateScope();
        var context = scope.ServiceProvider.GetRequiredService<EstoqueDbContext>();
        await context.Database.CloseConnectionAsync();
        await base.DisposeAsync();
    }

    private static async Task SeedTestDataAsync(EstoqueDbContext context)
    {
        // Seed de dados de teste será implementado conforme necessário
        await context.SaveChangesAsync();
    }
}