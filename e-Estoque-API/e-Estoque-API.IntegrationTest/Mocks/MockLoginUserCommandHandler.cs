using e_Estoque_API.Application.Auth.Commands;
using e_Estoque_API.Application.Auth.ViewModels;
using e_Estoque_API.Application.Common.Behaviours;
using e_Estoque_API.Core.Exceptions;
using MediatR;

namespace e_Estoque_API.IntegrationTest.Mocks;

public class MockLoginUserCommandHandler : IRequestHandler<LoginUserCommand, TokenViewModel>
{
    public Task<TokenViewModel> Handle(LoginUserCommand request, CancellationToken cancellationToken)
    {
        // Validate input for testing scenarios
        if (string.IsNullOrEmpty(request.Email) || string.IsNullOrEmpty(request.Password))
        {
            throw new e_Estoque_API.Core.Exceptions.ValidationException("Email and Password are required");
        }

        // Mock invalid credentials scenario
        if (request.Email == "invaliduser" || request.Password == "wrongpassword" || request.Password == "invalidpass")
        {
            throw new ForbiddenAccessException("Invalid username or password");
        }

        // Mock successful login for valid credentials
        var tokenViewModel = new TokenViewModel
        {
            AccessToken = "mock-access-token",
            RefreshToken = "mock-refresh-token",
            TokenType = "Bearer",
            ExpiresIn = 3600
        };

        return Task.FromResult(tokenViewModel);
    }
}

public class MockRefreshTokenCommandHandler : IRequestHandler<RefreshTokenCommand, TokenViewModel>
{
    public Task<TokenViewModel> Handle(RefreshTokenCommand request, CancellationToken cancellationToken)
    {
        // Validate input for testing scenarios
        if (string.IsNullOrEmpty(request.Token))
        {
            throw new e_Estoque_API.Core.Exceptions.ValidationException("Token is required");
        }

        // Mock invalid token scenario
        if (request.Token == "invalid-refresh-token")
        {
            throw new ForbiddenAccessException("Invalid refresh token");
        }

        // Mock successful token refresh
        var tokenViewModel = new TokenViewModel
        {
            AccessToken = "mock-refreshed-access-token",
            RefreshToken = "mock-new-refresh-token",
            TokenType = "Bearer",
            ExpiresIn = 3600
        };

        return Task.FromResult(tokenViewModel);
    }
}

public class MockRegisterUserCommandHandler : IRequestHandler<RegisterUserCommand, TokenViewModel>
{
    public Task<TokenViewModel> Handle(RegisterUserCommand request, CancellationToken cancellationToken)
    {
        // Mock successful user registration
        var tokenViewModel = new TokenViewModel
        {
            AccessToken = "mock-register-access-token",
            RefreshToken = "mock-register-refresh-token",
            TokenType = "Bearer",
            ExpiresIn = 3600
        };

        return Task.FromResult(tokenViewModel);
    }
}

public class MockSystemLoginCommandHandler : IRequestHandler<SystemLoginCommand, TokenViewModel>
{
    public Task<TokenViewModel> Handle(SystemLoginCommand request, CancellationToken cancellationToken)
    {
        // Mock successful system login
        var tokenViewModel = new TokenViewModel
        {
            AccessToken = "mock-system-access-token",
            RefreshToken = "mock-system-refresh-token",
            TokenType = "Bearer",
            ExpiresIn = 3600
        };

        return Task.FromResult(tokenViewModel);
    }
}