using e_Estoque_API.Application.Sales.Commands;
using e_Estoque_API.Application.Sales.Commands.Handlers;
using e_Estoque_API.Core.Entities;
using e_Estoque_API.Core.Exceptions;
using e_Estoque_API.Core.Repositories;
using e_Estoque_API.Infrastructure.MessageBus;
using Moq;
using Xunit;

namespace e_Estoque_API.UnitTest.Sales.Commands.Handlers;

public class DeleteSaleCommandHandlerTest : BaseTest
{
    private readonly Mock<ISaleRepository> _saleRepositoryMock;
    private readonly Mock<IMessageBusClient> _messageBusMock;
    private readonly DeleteSaleCommandHandler _handler;

    public DeleteSaleCommandHandlerTest()
    {
        _saleRepositoryMock = new Mock<ISaleRepository>();
        _messageBusMock = new Mock<IMessageBusClient>();
        _handler = new DeleteSaleCommandHandler(
            _saleRepositoryMock.Object,
            _messageBusMock.Object);
    }

    [Fact]
    public async Task DeleteSaleCommandHandlerSuccess()
    {
        // Arrange
        var saleId = Guid.NewGuid();
        var customerId = Guid.NewGuid();

        var existingSale = Sale.Create(
            1, 100.0m, 5.0m,
            Core.Enums.SaleType.Unitary,
            Core.Enums.PaymentType.CreditCard,
            DateTime.Now.AddDays(7), DateTime.Now, DateTime.Now,
            customerId,
            new List<SaleProduct> { new SaleProduct(1, Guid.NewGuid()) });

        var command = new DeleteSaleCommand(saleId);

        _saleRepositoryMock.Setup(x => x.GetByIdAsync(saleId))
            .ReturnsAsync(existingSale);
        _saleRepositoryMock.Setup(x => x.DisableAsync(saleId))
            .Returns(Task.CompletedTask);

        // Act
        var result = await _handler.Handle(command, CancellationToken.None);

        // Assert
        Assert.Equal(MediatR.Unit.Value, result);
        _saleRepositoryMock.Verify(x => x.DisableAsync(saleId), Times.Once);
    }

    [Fact]
    public async Task DeleteSaleCommandHandlerSaleNotFound()
    {
        // Arrange
        var saleId = Guid.NewGuid();
        var command = new DeleteSaleCommand(saleId);

        _saleRepositoryMock.Setup(x => x.GetByIdAsync(saleId))
            .ReturnsAsync((Sale?)null);

        // Act & Assert
        await Assert.ThrowsAsync<NotFoundException>(() => _handler.Handle(command, CancellationToken.None));
        _saleRepositoryMock.Verify(x => x.DisableAsync(It.IsAny<Guid>()), Times.Never);
    }
}
