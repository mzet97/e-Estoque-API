using e_Estoque_API.Application.Products.Commands;
using e_Estoque_API.Application.Products.Commands.Handlers;
using e_Estoque_API.Core.Entities;
using e_Estoque_API.Core.Exceptions;
using e_Estoque_API.Core.Repositories;
using e_Estoque_API.Infrastructure.MessageBus;
using e_Estoque_API.Domain.ValueObjects;
using MediatR;
using Microsoft.Extensions.DependencyInjection;
using Moq;
using Xunit;

namespace e_Estoque_API.UnitTest.Products.Commands.Handlers;

public class UpdateProductCommandHandlerTest : BaseTest
{
    private readonly Mock<IProductRepository> _productRepositoryMock;
    private readonly Mock<ICategoryRepository> _categoryRepositoryMock;
    private readonly Mock<ICompanyRepository> _companyRepositoryMock;
    private readonly Mock<IMessageBusClient> _messageBusMock;
    private readonly UpdateProductCommandHandler _handler;

    public UpdateProductCommandHandlerTest()
    {
        _productRepositoryMock = new Mock<IProductRepository>();
        _categoryRepositoryMock = new Mock<ICategoryRepository>();
        _companyRepositoryMock = new Mock<ICompanyRepository>();
        _messageBusMock = new Mock<IMessageBusClient>();
        
        _handler = new UpdateProductCommandHandler(
            _productRepositoryMock.Object,
            _messageBusMock.Object,
            _categoryRepositoryMock.Object,
            _companyRepositoryMock.Object);
    }

    [Fact]
    public async Task UpdateProductCommandHandlerSuccess()
    {
        // Arrange
        var productId = Guid.NewGuid();
        var categoryId = Guid.NewGuid();
        var companyId = Guid.NewGuid();
        
        var category = Category.Create("Test Category", "Test Description", "Short Desc");
        var companyAddress = new CompanyAddress(
            "Test Street",
            "123",
            "Apt 1",
            "Test Neighborhood",
            "Test District",
            "Test City",
            "Test Country",
            "12345-678",
            "-23.5505",
            "-46.6333"
        );
        var company = Company.Create(
            "Test Company",
            "12345678901234",
            "test@company.com",
            "Test Description",
            "123456789",
            companyAddress);
        var product = Product.Create("Original Product", "Original Description", "Short Desc", 50.00m, 1.0m, 10.0m, 5.0m, "image.jpg", categoryId, companyId);
        

        
        var command = new UpdateProductCommand
        {
            Id = productId,
            Name = "Updated Product",
            Description = "Updated Description",
            ShortDescription = "Updated Short Desc",
            Price = 150.75m,
            Weight = 1.5m,
            Height = 15.0m,
            Length = 7.5m,
            Image = "updated_image.jpg",
            IdCategory = categoryId,
            IdCompany = companyId
        };

        _productRepositoryMock.Setup(x => x.GetByIdAsync(productId))
            .ReturnsAsync(product);
        
        _categoryRepositoryMock.Setup(x => x.GetByIdAsync(categoryId))
            .ReturnsAsync(category);
        
        _companyRepositoryMock.Setup(x => x.GetByIdAsync(companyId))
            .ReturnsAsync(company);
        
        _productRepositoryMock.Setup(x => x.UpdateAsync(It.IsAny<Product>()))
            .Returns(Task.CompletedTask);

        // Act
        var result = await _handler.Handle(command, CancellationToken.None);

        // Assert
        Assert.IsType<Guid>(result);
        _productRepositoryMock.Verify(x => x.UpdateAsync(It.IsAny<Product>()), Times.Once);
        _messageBusMock.Verify(x => x.Publish(It.IsAny<object>(), It.IsAny<string>(), It.IsAny<string>()), Times.AtLeastOnce);
    }

    [Fact]
    public async Task UpdateProductCommandHandlerProductNotFound()
    {
        // Arrange
        var productId = Guid.NewGuid();
        var categoryId = Guid.NewGuid();
        var companyId = Guid.NewGuid();
        
        var command = new UpdateProductCommand
        {
            Id = productId,
            Name = "Updated Product",
            Description = "Updated Description",
            ShortDescription = "Updated Short Desc",
            Price = 150.75m,
            Weight = 1.5m,
            Height = 15.0m,
            Length = 7.5m,
            Image = "updated_image.jpg",
            IdCategory = categoryId,
            IdCompany = companyId
        };

        _productRepositoryMock.Setup(x => x.GetByIdAsync(productId))
            .ReturnsAsync((Product?)null);

        // Act & Assert - Should throw NotFoundException
        await Assert.ThrowsAsync<NotFoundException>(() => _handler.Handle(command, CancellationToken.None));
        _productRepositoryMock.Verify(x => x.UpdateAsync(It.IsAny<Product>()), Times.Never);
    }

    [Fact]
    public async Task UpdateProductCommandHandlerCategoryNotFound()
    {
        // Arrange
        var productId = Guid.NewGuid();
        var categoryId = Guid.NewGuid();
        var companyId = Guid.NewGuid();
        
        var product = Product.Create("Original Product", "Original Description", "Short Desc", 50.00m, 1.0m, 10.0m, 5.0m, "image.jpg", categoryId, companyId);
        
        var command = new UpdateProductCommand
        {
            Id = productId,
            Name = "Updated Product",
            Description = "Updated Description",
            ShortDescription = "Updated Short Desc",
            Price = 150.75m,
            Weight = 1.5m,
            Height = 15.0m,
            Length = 7.5m,
            Image = "updated_image.jpg",
            IdCategory = categoryId,
            IdCompany = companyId
        };

        _productRepositoryMock.Setup(x => x.GetByIdAsync(productId))
            .ReturnsAsync(product);
        
        _categoryRepositoryMock.Setup(x => x.GetByIdAsync(categoryId))
            .ReturnsAsync((Category?)null);

        // Act & Assert - Should throw NotFoundException
        await Assert.ThrowsAsync<NotFoundException>(() => _handler.Handle(command, CancellationToken.None));
        _productRepositoryMock.Verify(x => x.UpdateAsync(It.IsAny<Product>()), Times.Never);
    }

    [Fact]
    public async Task UpdateProductCommandHandlerCompanyNotFound()
    {
        // Arrange
        var productId = Guid.NewGuid();
        var categoryId = Guid.NewGuid();
        var companyId = Guid.NewGuid();
        
        var category = Category.Create("Test Category", "Test Description", "Short Desc");
        var product = Product.Create("Original Product", "Original Description", "Short Desc", 50.00m, 1.0m, 10.0m, 5.0m, "image.jpg", categoryId, companyId);
        
        var command = new UpdateProductCommand
        {
            Id = productId,
            Name = "Updated Product",
            Description = "Updated Description",
            ShortDescription = "Updated Short Desc",
            Price = 150.75m,
            Weight = 1.5m,
            Height = 15.0m,
            Length = 7.5m,
            Image = "updated_image.jpg",
            IdCategory = categoryId,
            IdCompany = companyId
        };

        _productRepositoryMock.Setup(x => x.GetByIdAsync(productId))
            .ReturnsAsync(product);
        
        _categoryRepositoryMock.Setup(x => x.GetByIdAsync(categoryId))
            .ReturnsAsync(category);
        
        _companyRepositoryMock.Setup(x => x.GetByIdAsync(companyId))
            .ReturnsAsync((Company?)null);

        // Act & Assert - Should throw NotFoundException
        await Assert.ThrowsAsync<NotFoundException>(() => _handler.Handle(command, CancellationToken.None));
        _productRepositoryMock.Verify(x => x.UpdateAsync(It.IsAny<Product>()), Times.Never);
    }
}