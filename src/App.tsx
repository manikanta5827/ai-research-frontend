import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert"
import { Card, CardContent } from "@/components/ui/card";
import { useEffect, useState } from "react";
import { v4 as uuidv4 } from "uuid";
import { Terminal } from "lucide-react";
import { Link } from "react-router-dom";
import './App.css';

function App() {

  const [topic, setTopic] = useState("");
  const [response, setResponse] = useState<string | object | null>(null);
  const [loading, setLoading] = useState<boolean>(false);
  const [error, setError] = useState<string | object | null>(null);
  const [topics, setTopics] = useState<Topic[] | null>(null);

  interface Topic {
    id: string;
    user: string;
    topic: string;
    status: string;
    progress: number;
    createdAt: string;
    completedAt: string;
    error: string | null;
  }

  interface TopicsResponse {
    status: string;
    message: string;
    topics: Topic[];
  }

  useEffect(() => {
    // create a uuid for user and store it which is used to differentiate user sessions
    let user = localStorage.getItem('user');

    if (!user) {
      user = uuidv4();
      localStorage.setItem('user', user);
    }
  }, []);

  useEffect(()=>{
    const user = localStorage.getItem('user');
    if (!user) return;

    async function fetchTopics() {
      try {
        const response = await fetch('http://localhost:4000/research',{
          method: 'GET',
          headers: {
            'Content-Type': 'application/json',
            'user': user as string
          }
        })

        if (response.ok) {
          const data: TopicsResponse = await response.json();
          setTopics(data.topics);
        }
      } catch (err) {
        console.error('Failed to fetch topics:', err);
      }
    }

    fetchTopics()
  },[])

  async function triggerResearch() {
    // make a post request to the backend api
    const user = localStorage.getItem('user');
    if (!user) return;

    setError(null);
    setResponse(null);
    setLoading(true);

    try {
      const response = await fetch('http://localhost:4000/research', {
        method: "POST",
        headers: {
          'Content-Type': 'application/json',
          'user': user
        },
        body: JSON.stringify({topic})
      });

      if(response.ok){
        const data = await response.json();
        setResponse(data);
      } else {
        setError(`Error: ${response.status} - ${response.statusText}`);
      }
    } catch (err) {
      setError(`Network error: ${err instanceof Error ? err.message : 'Unknown error'}`);
    } finally {
      setLoading(false);
    }
  }

  return (
    <>
    <div className="flex flex-col items-center gap-4 mt-24 font-mono">
      <div className="flex justify-center items-center w-full max-w-sm gap-2">
        <Input 
          type="text" 
          placeholder="Enter research topic" 
          value={topic}
          required
          className="text-white"
          onChange={(e) => setTopic(e.target.value)}
        />
        <Button type="submit" variant="outline" onClick={triggerResearch}>
          Search
        </Button>
      </div>
      {loading && (
        <Alert variant="default">
          <Terminal className="h-4 w-4" />
          <AlertTitle>Loading...</AlertTitle>
          <AlertDescription>
            Researching your topic, please wait...
          </AlertDescription>
        </Alert>
      )}
      {error && (
        <Alert variant="destructive">
          <Terminal className="h-4 w-4" />
          <AlertTitle>Error</AlertTitle>
          <AlertDescription>
            {typeof error === 'string' ? error : JSON.stringify(error, null, 2)}
          </AlertDescription>
        </Alert>
      )}
      {response && !loading && (
        <Alert variant="default">
          <Terminal className="h-4 w-4" />
          <AlertTitle>Research Results</AlertTitle>
          <AlertDescription>
            <pre className="whitespace-pre-wrap">
              {typeof response === 'string' ? response : JSON.stringify(response, null, 2)}
            </pre>
          </AlertDescription>
        </Alert>
      )}
    </div>
     {topics && topics.length > 0 && (
       <div className="mt-8 w-full max-w-2xl">
         <h3 className="text-white text-lg mb-4">Previous Research Topics</h3>
         <div className="space-y-2">
           {topics.map((topic) => (
             <Link key={topic.id} to={`/research/${topic.id}`} className="block">
              <Card className="bg-gray-800 border-gray-700 hover:bg-gray-700 transition-colors cursor-pointer">
                <CardContent className="p-4">
                  <div className="text-white font-medium">{topic.topic}</div>
                  <div className="text-gray-400 text-sm mt-1">
                    {topic.status} • {topic.progress}% • {new Date(topic.createdAt).toLocaleDateString()}
                  </div>
                </CardContent>
              </Card>
             </Link>
           ))}
         </div>
       </div>
     )}
    </>
  )
}

export default App