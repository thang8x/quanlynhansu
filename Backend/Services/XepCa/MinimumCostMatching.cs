namespace HrmsApi.Services.XepCa;

// Successive shortest augmenting paths with residual edges; daily graph capacities bound the work.
internal sealed class MinimumCostMatching
{
    internal sealed class Edge(int to, int reverse, int capacity, long cost)
    {
        public int To = to;
        public int Reverse = reverse;
        public int Capacity = capacity;
        public long Cost = cost;
    }
    private readonly List<Edge>[] graph;
    public MinimumCostMatching(int nodes)
    {
        graph = new List<Edge>[nodes];
        for (int index = 0; index < nodes; index++) graph[index] = [];
    }
    public Edge Add(int from, int to, int capacity, long cost)
    {
        var edge = new Edge(to, graph[to].Count, capacity, cost);
        var reverse = new Edge(from, graph[from].Count, 0, -cost);
        graph[from].Add(edge);
        graph[to].Add(reverse);
        return edge;
    }
    public void Run(int source, int sink)
    {
        while (true)
        {
            var distance = new long[graph.Length];
            Array.Fill(distance, long.MaxValue);
            var previousNode = new int[graph.Length];
            var previousEdge = new int[graph.Length];
            var queued = new bool[graph.Length];
            var queue = new Queue<int>();
            distance[source] = 0;
            queue.Enqueue(source);
            queued[source] = true;
            while (queue.Count > 0)
            {
                int node = queue.Dequeue();
                queued[node] = false;
                for (int index = 0; index < graph[node].Count; index++)
                {
                    var edge = graph[node][index];
                    if (edge.Capacity == 0 || distance[edge.To] <= distance[node] + edge.Cost) continue;
                    distance[edge.To] = distance[node] + edge.Cost;
                    previousNode[edge.To] = node;
                    previousEdge[edge.To] = index;
                    if (!queued[edge.To]) { queued[edge.To] = true; queue.Enqueue(edge.To); }
                }
            }
            if (distance[sink] == long.MaxValue) return;
            for (int node = sink; node != source; node = previousNode[node])
            {
                var edge = graph[previousNode[node]][previousEdge[node]];
                edge.Capacity--;
                graph[node][edge.Reverse].Capacity++;
            }
        }
    }
}
