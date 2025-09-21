import { useEffect, useState } from "react";
import { useParams, Link } from "react-router-dom";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { ArrowLeft } from "lucide-react";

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

function ResearchDetail() {
  const { id } = useParams<{ id: string }>();
  const [topic, setTopic] = useState<Topic | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const fetchTopic = async () => {
      try {
        const user = localStorage.getItem('user');
        if (!user) return;

        const response = await fetch(`http://localhost:4000/research/${id}`, {
          method: 'GET',
          headers: {
            'Content-Type': 'application/json',
            'user': user as string
          }
        });

        if (response.ok) {
          const data = await response.json();
          setTopic(data);
        } else {
          setError('Failed to fetch research details');
        }
      } catch (err) {
        setError(`Network error occurred ${err}`);
      } finally {
        setLoading(false);
      }
    };

    if (id) {
      fetchTopic();
    }
  }, [id]);

  if (loading) {
    return (
      <div className="flex justify-center items-center min-h-screen">
        <div className="text-white">Loading...</div>
      </div>
    );
  }

  if (error || !topic) {
    return (
      <div className="flex flex-col items-center justify-center min-h-screen gap-4">
        <div className="text-white text-xl">{error || 'Research not found'}</div>
        <Link to="/">
          <Button variant="outline">
            <ArrowLeft className="h-4 w-4 mr-2" />
            Back to Home
          </Button>
        </Link>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-black text-white p-8">
      <div className="max-w-4xl mx-auto">
        <div className="mb-6">
          <Link to="/">
            <Button variant="outline" className="mb-4">
              <ArrowLeft className="h-4 w-4 mr-2" />
              Back to Home
            </Button>
          </Link>
          <h1 className="text-3xl font-bold">{topic.topic}</h1>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <Card className="bg-gray-800 border-gray-700">
            <CardHeader>
              <CardTitle>Research Details</CardTitle>
            </CardHeader>
            <CardContent className="space-y-2">
              <div><strong>Status:</strong> {topic.status}</div>
              <div><strong>Progress:</strong> {topic.progress}%</div>
              <div><strong>Created:</strong> {new Date(topic.createdAt).toLocaleString()}</div>
              {topic.completedAt && (
                <div><strong>Completed:</strong> {new Date(topic.completedAt).toLocaleString()}</div>
              )}
              {topic.error && (
                <div className="text-red-400"><strong>Error:</strong> {topic.error}</div>
              )}
            </CardContent>
          </Card>

          <Card className="bg-gray-800 border-gray-700">
            <CardHeader>
              <CardTitle>Research Results</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-gray-300">
                Research results will be displayed here when available.
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}

export default ResearchDetail;
