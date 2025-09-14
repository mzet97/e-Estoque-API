using e_Estoque_API.Application.Products.Commands;
using e_Estoque_API.Application.Products.Commands.Handlers;
using e_Estoque_API.Core.Entities;
using e_Estoque_API.Core.Exceptions;
using e_Estoque_API.Core.Repositories;
using e_Estoque_API.Domain.ValueObjects;
using e_Estoque_API.Infrastructure.MessageBus;
using Moq;
using Xunit;

namespace e_Estoque_API.UnitTest.Products.Commands.Handlers;

public class CreateProductCommandHandlerTest : BaseTest
{
    private readonly Mock<IProductRepository> _productRepositoryMock;
    private readonly Mock<ICategoryRepository> _categoryRepositoryMock;
    private readonly Mock<ICompanyRepository> _companyRepositoryMock;
    private readonly Mock<IMessageBusClient> _messageBusMock;
    private readonly CreateProductCommandHandler _handler;

    public CreateProductCommandHandlerTest()
    {
        _productRepositoryMock = new Mock<IProductRepository>();
        _categoryRepositoryMock = new Mock<ICategoryRepository>();
        _companyRepositoryMock = new Mock<ICompanyRepository>();
        _messageBusMock = new Mock<IMessageBusClient>();
        
        _handler = new CreateProductCommandHandler(
            _productRepositoryMock.Object,
            _messageBusMock.Object,
            _categoryRepositoryMock.Object,
            _companyRepositoryMock.Object);
    }

    [Fact]
    public async Task CreateProductCommandHandlerSuccess()
    {
        // Arrange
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
            "12345678901",
            "test@company.com",
            "Test Description",
            "123456789",
            companyAddress);
        
        var command = new CreateProductCommand
        {
            Name = "Test Product",
            Description = "Test Description",
            ShortDescription = "Short Desc",
            Price = 100.50m,
            Weight = 1.0m,
            Height = 10.0m,
            Length = 5.0m,
            Image = "image.jpg",
            IdCategory = categoryId,
            IdCompany = companyId
        };

        _categoryRepositoryMock.Setup(x => x.GetByIdAsync(categoryId))
            .ReturnsAsync(category);
        
        _companyRepositoryMock.Setup(x => x.GetByIdAsync(companyId))
            .ReturnsAsync(company);
        
        _productRepositoryMock.Setup(x => x.AddAsync(It.IsAny<Product>()))
            .Returns(Task.CompletedTask);

        // Act
        var result = await _handler.Handle(command, CancellationToken.None);

        // Assert
        Assert.IsType<Guid>(result);
        _productRepositoryMock.Verify(x => x.AddAsync(It.IsAny<Product>()), Times.Once);
        _messageBusMock.Verify(x => x.Publish(It.IsAny<object>(), It.IsAny<string>(), It.IsAny<string>()), Times.Once);
    }

    [Fact]
    public async Task CreateProductCommandHandlerCategoryNotFound()
    {
        // Arrange
        var categoryId = Guid.NewGuid();
        var companyId = Guid.NewGuid();
        
        var nonExistentCategoryId = Guid.NewGuid();
        var command = new CreateProductCommand
        {
            Name = "Test Product",
            Description = "Test Description",
            ShortDescription = "Short Desc",
            Price = 100.50m,
            Weight = 1.0m,
            Height = 10.0m,
            Length = 5.0m,
            Image = "image.jpg",
            IdCategory = nonExistentCategoryId,
            IdCompany = companyId
        };

        _categoryRepositoryMock.Setup(x => x.GetByIdAsync(nonExistentCategoryId))
            .ReturnsAsync((Category?)null);

        // Act & Assert - Should throw NotFoundException
        await Assert.ThrowsAsync<NotFoundException>(() => _handler.Handle(command, CancellationToken.None));
        _productRepositoryMock.Verify(x => x.AddAsync(It.IsAny<Product>()), Times.Never);
    }

    [Fact]
    public async Task CreateProductCommandHandlerCompanyNotFound()
    {
        // Arrange
        var categoryId = Guid.NewGuid();
        var companyId = Guid.NewGuid();
        
        var category = Category.Create("Test Category", "Test Description", "Short Desc");
        
        var nonExistentCompanyId = Guid.NewGuid();
        var command = new CreateProductCommand
        {
            Name = "Test Product",
            Description = "Test Description",
            ShortDescription = "Short Desc",
            Price = 100.50m,
            Weight = 1.0m,
            Height = 10.0m,
            Length = 5.0m,
            Image = "image.jpg",
            IdCategory = categoryId,
            IdCompany = nonExistentCompanyId
        };

        _categoryRepositoryMock.Setup(x => x.GetByIdAsync(categoryId))
            .ReturnsAsync(category);
        
        _companyRepositoryMock.Setup(x => x.GetByIdAsync(nonExistentCompanyId))
            .ReturnsAsync((Company?)null);

        // Act & Assert - Should throw NotFoundException
        await Assert.ThrowsAsync<NotFoundException>(() => _handler.Handle(command, CancellationToken.None));
        _productRepositoryMock.Verify(x => x.AddAsync(It.IsAny<Product>()), Times.Never);
    }
}