import { CodeSnippet } from '../types';

export const INITIAL_SNIPPETS: CodeSnippet[] = [
  {
    id: 'snip-1',
    title: 'Custom Debounce Hook in React 18+',
    description: 'A type-safe custom React hook for debouncing fast-changing values like search input.',
    category: 'frontend',
    language: 'typescript',
    tags: ['react', 'hooks', 'performance'],
    difficulty: 'Intermediate',
    code: `import { useState, useEffect } from 'react';

export function useDebounce<T>(value: T, delayMs: number = 300): T {
  const [debouncedValue, setDebouncedValue] = useState<T>(value);

  useEffect(() => {
    const handler = setTimeout(() => {
      setDebouncedValue(value);
    }, delayMs);

    return () => {
      clearTimeout(handler);
    };
  }, [value, delayMs]);

  return debouncedValue;
}`
  },
  {
    id: 'snip-2',
    title: 'Robust Exponential Backoff Retry',
    description: 'Retries asynchronous operations with exponential backoff, jitter, and customizable bail conditions.',
    category: 'backend',
    language: 'typescript',
    tags: ['async', 'networking', 'resilience'],
    difficulty: 'Advanced',
    code: `export async function retryWithBackoff<T>(
  fn: () => Promise<T>,
  retries: number = 3,
  delay: number = 1000,
  factor: number = 2
): Promise<T> {
  try {
    return await fn();
  } catch (error) {
    if (retries <= 0) throw error;
    
    // Calculate jittered exponential delay
    const jitter = Math.random() * 200;
    const waitTime = delay + jitter;
    
    console.warn(\`Retrying in \${Math.round(waitTime)}ms... Remaining attempts: \${retries}\`);
    await new Promise((resolve) => setTimeout(resolve, waitTime));
    
    return retryWithBackoff(fn, retries - 1, delay * factor, factor);
  }
}`
  },
  {
    id: 'snip-3',
    title: 'Least Recently Used (LRU) Cache',
    description: 'High-performance LRU cache implementation using a Doubly Linked List and Hash Map with O(1) operations.',
    category: 'algorithms',
    language: 'typescript',
    tags: ['data-structures', 'cache', 'algorithms'],
    difficulty: 'Advanced',
    code: `class LRUNode<K, V> {
  constructor(
    public key: K,
    public value: V,
    public prev: LRUNode<K, V> | null = null,
    public next: LRUNode<K, V> | null = null
  ) {}
}

export class LRUCache<K, V> {
  private capacity: number;
  private map = new Map<K, LRUNode<K, V>>();
  private head: LRUNode<K, V> | null = null;
  private tail: LRUNode<K, V> | null = null;

  constructor(capacity: number) {
    this.capacity = capacity;
  }

  get(key: K): V | null {
    const node = this.map.get(key);
    if (!node) return null;
    this.moveToHead(node);
    return node.value;
  }

  put(key: K, value: V): void {
    if (this.map.has(key)) {
      const node = this.map.get(key)!;
      node.value = value;
      this.moveToHead(node);
    } else {
      const newNode = new LRUNode(key, value);
      if (this.map.size >= this.capacity) {
        this.removeTail();
      }
      this.addToHead(newNode);
      this.map.set(key, newNode);
    }
  }

  private moveToHead(node: LRUNode<K, V>): void {
    this.removeNode(node);
    this.addToHead(node);
  }

  private addToHead(node: LRUNode<K, V>): void {
    node.next = this.head;
    node.prev = null;
    if (this.head) this.head.prev = node;
    this.head = node;
    if (!this.tail) this.tail = node;
  }

  private removeNode(node: LRUNode<K, V>): void {
    if (node.prev) node.prev.next = node.next;
    else this.head = node.next;
    if (node.next) node.next.prev = node.prev;
    else this.tail = node.prev;
  }

  private removeTail(): void {
    if (!this.tail) return;
    this.map.delete(this.tail.key);
    this.removeNode(this.tail);
  }
}`
  },
  {
    id: 'snip-4',
    title: 'Fast Async Python File Worker & Web Scraper',
    description: 'Asynchronous concurrency scraper and parser using aiohttp and asyncio tasks.',
    category: 'backend',
    language: 'python',
    tags: ['python', 'asyncio', 'web-scraping'],
    difficulty: 'Intermediate',
    code: `import asyncio
import aiohttp
from typing import List, Dict

async def fetch_endpoint(session: aiohttp.ClientSession, url: str) -> Dict:
    try:
        async with session.get(url, timeout=5) as response:
            status = response.status
            data = await response.text()
            return {"url": url, "status": status, "bytes": len(data)}
    except Exception as e:
        return {"url": url, "error": str(e)}

async def fetch_all(urls: List[str]):
    connector = aiohttp.TCPConnector(limit=10)
    async with aiohttp.ClientSession(connector=connector) as session:
        tasks = [fetch_endpoint(session, url) for url in urls]
        results = await asyncio.gather(*tasks)
        for res in results:
            print(f"[{res.get('status', 'FAIL')}] {res['url']}")
        return results

if __name__ == "__main__":
    targets = ["https://httpbin.org/get", "https://api.github.com"]
    asyncio.run(fetch_all(targets))`
  },
  {
    id: 'snip-5',
    title: 'SQL Window Functions & Running Totals',
    description: 'Calculate 7-day rolling averages, month-to-date running totals, and partitioned customer rankings.',
    category: 'database',
    language: 'sql',
    tags: ['sql', 'analytics', 'window-functions'],
    difficulty: 'Intermediate',
    code: `WITH DailyMetrics AS (
  SELECT 
    DATE_TRUNC('day', order_date) AS order_day,
    customer_id,
    SUM(amount) AS daily_revenue,
    COUNT(order_id) AS orders_count
  FROM transactions
  WHERE order_date >= CURRENT_DATE - INTERVAL '90 days'
  GROUP BY 1, 2
)
SELECT 
  order_day,
  customer_id,
  daily_revenue,
  -- Cumulative revenue by customer over time
  SUM(daily_revenue) OVER (
    PARTITION BY customer_id 
    ORDER BY order_day 
    ROWS BETWEEN UNBOUNDED PRECEDING AND CURRENT ROW
  ) AS customer_cumulative_revenue,
  -- 7-day trailing moving average
  AVG(daily_revenue) OVER (
    ORDER BY order_day 
    ROWS BETWEEN 6 PRECEDING AND CURRENT ROW
  ) AS rolling_7d_avg_rev,
  -- Dense rank by spending in current calendar month
  DENSE_RANK() OVER (
    PARTITION BY DATE_TRUNC('month', order_day) 
    ORDER BY daily_revenue DESC
  ) AS monthly_rank
FROM DailyMetrics
ORDER BY order_day DESC;`
  },
  {
    id: 'snip-6',
    title: 'Concurrent Worker Pool in Go',
    description: 'Idiomatic Go concurrency pattern utilizing channels, sync.WaitGroup, and buffered queues.',
    category: 'backend',
    language: 'go',
    tags: ['go', 'concurrency', 'goroutines'],
    difficulty: 'Intermediate',
    code: `package main

import (
	"fmt"
	"sync"
	"time"
)

type Job struct {
	ID    int
	Input string
}

type Result struct {
	Job    Job
	Output string
}

func worker(id int, jobs <-chan Job, results chan<- Result, wg *sync.WaitGroup) {
	defer wg.Done()
	for j := range jobs {
		time.Sleep(50 * time.Millisecond) // Simulate computational work
		results <- Result{
			Job:    j,
			Output: fmt.Sprintf("Worker #%d processed %s", id, j.Input),
		}
	}
}

func main() {
	const numJobs = 10
	const numWorkers = 3

	jobs := make(chan Job, numJobs)
	results := make(chan Result, numJobs)
	var wg sync.WaitGroup

	for w := 1; w <= numWorkers; w++ {
		wg.Add(1)
		go worker(w, jobs, results, &wg)
	}

	for j := 1; j <= numJobs; j++ {
		jobs <- Job{ID: j, Input: fmt.Sprintf("task_%d", j)}
	}
	close(jobs)

	wg.Wait()
	close(results)

	for res := range results {
		fmt.Printf("[Job %d]: %s\\n", res.Job.ID, res.Output)
	}
}`
  }
];

export const STARTER_CODE_BY_LANG: Record<string, string> = {
  typescript: `// TypeScript Playground
interface User {
  id: string;
  name: string;
  roles: string[];
}

function processUserData(user: User): string {
  const isAdmin = user.roles.includes('admin');
  return \`User: \${user.name} (\${isAdmin ? 'Elevated Privileges' : 'Standard'})\`;
}

const sampleUser: User = {
  id: 'usr_9481',
  name: 'Süleyman Topuz',
  roles: ['developer', 'admin']
};

console.log(processUserData(sampleUser));
`,
  javascript: `// JavaScript Playground
function calculateMetrics(numbers) {
  const sum = numbers.reduce((acc, n) => acc + n, 0);
  const average = sum / numbers.length;
  const max = Math.max(...numbers);
  return { sum, average, max };
}

const data = [12, 45, 78, 23, 91, 56];
console.log('Metrics analysis:', calculateMetrics(data));
`,
  python: `# Python Sandbox
import math

def calculate_primes(limit: int):
    primes = []
    for num in range(2, limit + 1):
        is_prime = all(num % i != 0 for i in range(2, int(math.isqrt(num)) + 1))
        if is_prime:
            primes.append(num)
    return primes

primes_to_50 = calculate_primes(50)
print(f"Found {len(primes_to_50)} primes up to 50: {primes_to_50}")
`,
  go: `package main

import "fmt"

func main() {
    names := []string{"Süleyman", "Blackbox AI", "Gemini 2.5", "TypeScript"}
    for i, name := range names {
        fmt.Printf("[%d] Hello %s!\\n", i+1, name)
    }
}
`,
  rust: `fn main() {
    let numbers = vec![10, 20, 30, 40, 50];
    let doubled: Vec<i32> = numbers.iter().map(|&x| x * 2).collect();
    println!("Original: {:?}", numbers);
    println!("Doubled:  {:?}", doubled);
}
`,
  sql: `-- SQL Playground
SELECT 
    u.id,
    u.username,
    COUNT(c.id) AS total_commits,
    MAX(c.created_at) AS last_activity
FROM users u
LEFT JOIN commits c ON c.author_id = u.id
GROUP BY u.id, u.username
HAVING COUNT(c.id) > 0
ORDER BY total_commits DESC;
`,
  html: `<!DOCTYPE html>
<html>
<head>
  <style>
    body { font-family: sans-serif; background: #0f172a; color: #f8fafc; padding: 20px; }
    .badge { background: #38bdf8; color: #0f172a; padding: 4px 8px; border-radius: 4px; font-weight: bold; }
  </style>
</head>
<body>
  <h1>Blackbox AI Code Studio</h1>
  <p>Status: <span class="badge">Active & Ready</span></p>
</body>
</html>
`,
  java: `public class Main {
    public static void main(String[] args) {
        String project = "S-leyman-";
        System.out.println("Executing workspace test for: " + project);
        for (int i = 1; i <= 3; i++) {
            System.out.println("Processing stage " + i + " complete.");
        }
    }
}
`
};
