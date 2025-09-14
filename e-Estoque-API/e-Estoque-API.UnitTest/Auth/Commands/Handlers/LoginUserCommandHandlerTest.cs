using e_Estoque_API.Application.Auth.Commands;
using e_Estoque_API.Application.Auth.Commands.Handlers;
using e_Estoque_API.Application.Auth.ViewModels;
using e_Estoque_API.Application.Common.Behaviours;
using e_Estoque_API.Core.Models;
using MediatR;
using Microsoft.Extensions.DependencyInjection;
using Moq;
using Moq.Protected;
using System.Net;
using System.Text;
using System.Text.Json;

namespace e_Estoque_API.UnitTest.Auth.Commands.Handlers;

public class LoginUserCommandHandlerTest : BaseTest
{
    private readonly Mock<IHttpClientFactory> _httpClientFactoryMock;
    private readonly Mock<HttpMessageHandler> _httpMessageHandlerMock;
    private readonly HttpClient _httpClient;
    private readonly LoginUserCommandHandler _handler;

    public LoginUserCommandHandlerTest()
    {
        _httpClientFactoryMock = new Mock<IHttpClientFactory>();
        _httpMessageHandlerMock = new Mock<HttpMessageHandler>();
        
        _httpClient = new HttpClient(_httpMessageHandlerMock.Object)
        {
            BaseAddress = new Uri("https://test.com")
        };
        
        _httpClientFactoryMock.Setup(x => x.CreateClient(It.IsAny<string>())).Returns(_httpClient);
        
        var keycloak = new Core.Models.Keycloak
        {
            AuthServerUrl = "https://test.com/auth/",
            Realm = "test-realm",
            Resource = "test-client",
            Credentials = new Credentials { Secret = "test-secret" }
        };
        
        _handler = new LoginUserCommandHandler(_httpClientFactoryMock.Object, keycloak, new Mock<IMediator>().Object);
    }

    [Fact]
    public async Task LoginUserCommandHandlerSuccess()
    {
        // Arrange
        var command = new LoginUserCommand
        {
            Email = "test@example.com",
            Password = "password123"
        };

        var tokenResponse = new TokenViewModel
        {
            AccessToken = "test-access-token",
            RefreshToken = "test-refresh-token"
        };

        var jsonResponse = JsonSerializer.Serialize(tokenResponse, new JsonSerializerOptions
        {
            PropertyNamingPolicy = JsonNamingPolicy.SnakeCaseLower
        });

        var httpResponseMessage = new HttpResponseMessage(HttpStatusCode.OK)
        {
            Content = new StringContent(jsonResponse, Encoding.UTF8, "application/json")
        };

        _httpMessageHandlerMock.Protected()
            .Setup<Task<HttpResponseMessage>>("SendAsync", ItExpr.IsAny<HttpRequestMessage>(), ItExpr.IsAny<CancellationToken>())
            .ReturnsAsync(httpResponseMessage);

        // Act
        var result = await _handler.Handle(command, CancellationToken.None);

        // Assert
        Assert.NotNull(result);
        Assert.Equal("test-access-token", result.AccessToken);
        Assert.Equal("test-refresh-token", result.RefreshToken);
    }

    [Fact]
    public async Task LoginUserCommandHandlerFailure_InvalidCredentials()
    {
        // Arrange
        var command = new LoginUserCommand
        {
            Email = "invalid@example.com",
            Password = "wrongpassword"
        };

        var jsonResponse = JsonSerializer.Serialize(new { }, new JsonSerializerOptions
        {
            PropertyNamingPolicy = JsonNamingPolicy.SnakeCaseLower
        });

        var httpResponseMessage = new HttpResponseMessage(HttpStatusCode.OK)
        {
            Content = new StringContent(jsonResponse, Encoding.UTF8, "application/json")
        };

        _httpMessageHandlerMock.Protected()
            .Setup<Task<HttpResponseMessage>>("SendAsync", ItExpr.IsAny<HttpRequestMessage>(), ItExpr.IsAny<CancellationToken>())
            .ReturnsAsync(httpResponseMessage);

        // Act & Assert
        await Assert.ThrowsAsync<ForbiddenAccessException>(() => _handler.Handle(command, CancellationToken.None));
    }
}