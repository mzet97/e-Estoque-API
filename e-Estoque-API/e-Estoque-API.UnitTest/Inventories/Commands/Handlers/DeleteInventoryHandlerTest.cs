using e_Estoque_API.Application.Inventories.Commands;
using e_Estoque_API.Application.Inventories.Commands.Handlers;
using e_Estoque_API.Core.Entities;
using e_Estoque_API.Core.Exceptions;
using e_Estoque_API.Core.Repositories;
using e_Estoque_API.Infrastructure.MessageBus;
using MediatR;
using Moq;
using Xunit;

namespace e_Estoque_API.UnitTest.Inventories.Commands.Handlers;

public class DeleteInventoryHandlerTest : BaseTest
{
    private readonly Mock<IInventoryRepository> _inventoryRepositoryMock;
    private readonly Mock<IMessageBusClient> _messageBusMock;
    private readonly DeleteInventoryHandler _handler;

    public DeleteInventoryHandlerTest()
    {
        _inventoryRepositoryMock = new Mock<IInventoryRepository>();
        _messageBusMock = new Mock<IMessageBusClient>();
        _handler = new DeleteInventoryHandler(_inventoryRepositoryMock.Object, _messageBusMock.Object);
    }

    [Fact]
    public async Task DeleteInventoryHandlerSuccess()
    {
        // Arrange
        var inventoryId = Guid.NewGuid();
        var productId = Guid.NewGuid();
        var existingInventory = Inventory.Create(10, DateTime.Now.AddDays(-1), productId);

        var command = new DeleteInventoryCommand(inventoryId);

        _inventoryRepositoryMock.Setup(x => x.GetByIdAsync(inventoryId))
            .ReturnsAsync(existingInventory);

        _inventoryRepositoryMock.Setup(x => x.RemoveAsync(existingInventory.Id))
            .Returns(Task.CompletedTask);

        // Act
        var result = await _handler.Handle(command, CancellationToken.None);

        // Assert
        Assert.Equal(Unit.Value, result);
        _inventoryRepositoryMock.Verify(x => x.GetByIdAsync(inventoryId), Times.Once);
        _inventoryRepositoryMock.Verify(x => x.RemoveAsync(existingInventory.Id), Times.Once);
    }

    [Fact]
    public async Task DeleteInventoryHandlerInventoryNotFound()
    {
        // Arrange
        var inventoryId = Guid.NewGuid();
        var command = new DeleteInventoryCommand(inventoryId);

        _inventoryRepositoryMock.Setup(x => x.GetByIdAsync(inventoryId))
            .ReturnsAsync((Inventory)null);

        _messageBusMock.Setup(x => x.Publish(It.IsAny<object>(), It.IsAny<string>(), It.IsAny<string>()))
            .Verifiable();

        // Act & Assert
        await Assert.ThrowsAsync<NotFoundException>(() => _handler.Handle(command, CancellationToken.None));
        _inventoryRepositoryMock.Verify(x => x.GetByIdAsync(inventoryId), Times.Once);
        _inventoryRepositoryMock.Verify(x => x.RemoveAsync(It.IsAny<Guid>()), Times.Never);
        _messageBusMock.Verify(x => x.Publish(It.IsAny<object>(), It.IsAny<string>(), It.IsAny<string>()), Times.Once);
    }
}