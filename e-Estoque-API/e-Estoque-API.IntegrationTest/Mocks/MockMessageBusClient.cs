using e_Estoque_API.Infrastructure.MessageBus;

namespace e_Estoque_API.IntegrationTest.Mocks;

public class MockMessageBusClient : IMessageBusClient
{
    public void Publish(object message, string routingKey, string exchange)
    {
        // Mock implementation - does nothing for tests
        // In a real test scenario, you might want to capture these calls for verification
    }
}