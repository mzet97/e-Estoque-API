using e_Estoque_API.Application.Inventories.Commands;
using e_Estoque_API.Application.Inventories.Commands.Handlers;
using e_Estoque_API.Core.Entities;
using e_Estoque_API.Core.Exceptions;
using e_Estoque_API.Core.Repositories;
using e_Estoque_API.Infrastructure.MessageBus;
using Moq;
using Xunit;

namespace e_Estoque_API.UnitTest.Inventories.Commands.Handlers;

public class CreateInventoryCommandHandlerTest : BaseTest
{
    private readonly Mock<IInventoryRepository> _inventoryRepositoryMock;
    private readonly Mock<IProductRepository> _productRepositoryMock;
    private readonly Mock<IMessageBusClient> _messageBusMock;
    private readonly CreateInventoryCommandHandler _handler;

    public CreateInventoryCommandHandlerTest()
    {
        _inventoryRepositoryMock = new Mock<IInventoryRepository>();
        _productRepositoryMock = new Mock<IProductRepository>();
        _messageBusMock = new Mock<IMessageBusClient>();
        _handler = new CreateInventoryCommandHandler(
            _inventoryRepositoryMock.Object,
            _productRepositoryMock.Object,
            _messageBusMock.Object);
    }

    [Fact]
    public async Task CreateInventoryCommandHandlerSuccess()
    {
        // Arrange
        var productId = Guid.NewGuid();
        var product = Product.Create(
            "Test Product",
            "Test Description",
            "Short Desc",
            100.50m,
            1.0m,
            10.0m,
            5.0m,
            "image.jpg",
            Guid.NewGuid(),
            Guid.NewGuid());

        var command = new CreateInventoryCommand
        {
            Quantity = 10,
            DateOrder = DateTime.Now,
            IdProduct = productId
        };

        _productRepositoryMock.Setup(x => x.GetByIdAsync(productId))
            .ReturnsAsync(product);
        
        _inventoryRepositoryMock.Setup(x => x.AddAsync(It.IsAny<Inventory>()))
            .Returns(Task.CompletedTask);

        // Act
        var result = await _handler.Handle(command, CancellationToken.None);

        // Assert
        Assert.IsType<Guid>(result);
        _inventoryRepositoryMock.Verify(x => x.AddAsync(It.IsAny<Inventory>()), Times.Once);
        _messageBusMock.Verify(x => x.Publish(It.IsAny<object>(), It.IsAny<string>(), It.IsAny<string>()), Times.AtLeastOnce);
    }

    [Fact]
    public async Task CreateInventoryCommandHandlerProductNotFound()
    {
        // Arrange
        var productId = Guid.NewGuid();
        var command = new CreateInventoryCommand
        {
            Quantity = 10,
            DateOrder = DateTime.Now,
            IdProduct = productId
        };

        _productRepositoryMock.Setup(x => x.GetByIdAsync(productId))
            .ReturnsAsync((Product?)null);

        // Act & Assert
        await Assert.ThrowsAsync<NotFoundException>(() => _handler.Handle(command, CancellationToken.None));
        _inventoryRepositoryMock.Verify(x => x.AddAsync(It.IsAny<Inventory>()), Times.Never);
    }

    [Fact]
    public async Task CreateInventoryCommandHandlerValidationFailure()
    {
        // Arrange
        var productId = Guid.NewGuid();
        var command = new CreateInventoryCommand
        {
            Quantity = -1, // Invalid quantity
            DateOrder = DateTime.Now,
            IdProduct = productId
        };

        // Act & Assert
        await Assert.ThrowsAsync<ValidationException>(() => _handler.Handle(command, CancellationToken.None));
        _inventoryRepositoryMock.Verify(x => x.AddAsync(It.IsAny<Inventory>()), Times.Never);
        _productRepositoryMock.Verify(x => x.GetByIdAsync(It.IsAny<Guid>()), Times.Never);
    }
}