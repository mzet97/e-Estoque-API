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

public class RegisterUserCommandHandlerTest : BaseTest
    {
        private readonly Mock<IHttpClientFactory> _httpClientFactoryMock;
        private readonly Mock<HttpMessageHandler> _httpMessageHandlerMock;
        private readonly Mock<IMediator> _mediatorMock;
        private readonly HttpClient _httpClient;
        private readonly RegisterUserCommandHandler _handler;

    public RegisterUserCommandHandlerTest()
        {
            _httpClientFactoryMock = new Mock<IHttpClientFactory>();
            _httpMessageHandlerMock = new Mock<HttpMessageHandler>();
            _mediatorMock = new Mock<IMediator>();
            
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
            
            _handler = new RegisterUserCommandHandler(_httpClientFactoryMock.Object, keycloak, _mediatorMock.Object);
        }

    [Fact]
    public async Task RegisterUserCommandHandlerSuccess()
    {
        // Arrange
        var command = new RegisterUserCommand
        {
            Username = "testuser",
            Password = "password123",
            ConfirmPassword = "password123",
            Email = "test@example.com",
            FirstName = "Test",
            LastName = "User"
        };

        var systemToken = new TokenViewModel
        {
            AccessToken = "system-token",
            RefreshToken = "system-refresh"
        };

        var loginToken = new TokenViewModel
        {
            AccessToken = "user-token",
            RefreshToken = "user-refresh"
        };

        _mediatorMock.Setup(x => x.Send(It.IsAny<SystemLoginCommand>(), It.IsAny<CancellationToken>()))
            .ReturnsAsync(systemToken);

        _mediatorMock.Setup(x => x.Send(It.IsAny<LoginUserCommand>(), It.IsAny<CancellationToken>()))
            .ReturnsAsync(loginToken);

        var httpResponseMessage = new HttpResponseMessage(HttpStatusCode.Created);

        _httpMessageHandlerMock.Protected()
            .Setup<Task<HttpResponseMessage>>("SendAsync", ItExpr.IsAny<HttpRequestMessage>(), ItExpr.IsAny<CancellationToken>())
            .ReturnsAsync(httpResponseMessage);

        // Act
        var result = await _handler.Handle(command, CancellationToken.None);

        // Assert
        Assert.NotNull(result);
        Assert.Equal("user-token", result.AccessToken);
        Assert.Equal("user-refresh", result.RefreshToken);
    }

    [Fact]
    public async Task RegisterUserCommandHandlerFailure_UserCreationFailed()
    {
        // Arrange
        var command = new RegisterUserCommand
        {
            Username = "testuser",
            Password = "password123",
            ConfirmPassword = "password123",
            Email = "test@example.com",
            FirstName = "Test",
            LastName = "User"
        };

        var systemToken = new TokenViewModel
        {
            AccessToken = "system-token",
            RefreshToken = "system-refresh"
        };

        _mediatorMock.Setup(x => x.Send(It.IsAny<SystemLoginCommand>(), It.IsAny<CancellationToken>()))
            .ReturnsAsync(systemToken);

        var httpResponseMessage = new HttpResponseMessage(HttpStatusCode.BadRequest);

        _httpMessageHandlerMock.Protected()
            .Setup<Task<HttpResponseMessage>>("SendAsync", ItExpr.IsAny<HttpRequestMessage>(), ItExpr.IsAny<CancellationToken>())
            .ReturnsAsync(httpResponseMessage);

        // Act & Assert
        await Assert.ThrowsAsync<ForbiddenAccessException>(() => _handler.Handle(command, CancellationToken.None));
    }
}