'use client';

import { useEffect, useState } from 'react';
import { supabase } from '@/lib/supabase';
import { useAuth } from '@/contexts/AuthContext';

export default function DebugPage() {
  const [results, setResults] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const { user, loading: authLoading } = useAuth();

  useEffect(() => {
    if (authLoading) return;

    const runTests = async () => {
      const tests = [];

      // Test 1: Check user authentication (using AuthContext)
      try {
        // AuthContextから
        tests.push({
          name: 'User Authentication (AuthContext)',
          status: user ? 'success' : 'failed',
          data: user ? { id: user.id, email: user.email } : null,
          error: !user ? 'Auth session missing from AuthContext!' : null
        });
      } catch (err) {
        tests.push({
          name: 'User Authentication (AuthContext)',
          status: 'error',
          error: (err as Error).message
        });
      }

      // Test 1b: Check user authentication (direct Supabase call)
      try {
        const { data: { session }, error: sessionError } = await supabase.auth.getSession();
        const { data: { user: directUser }, error: userError } = await supabase.auth.getUser();
        tests.push({
          name: 'User Authentication (Direct)',
          status: directUser ? 'success' : 'failed',
          data: {
            user: directUser ? { id: directUser.id, email: directUser.email } : null,
            session_exists: !!session,
            session_expires_at: session?.expires_at,
            session_token_type: session?.token_type
          },
          error: !directUser ? (userError?.message || sessionError?.message || 'No session found') : null
        });
      } catch (err) {
        tests.push({
          name: 'User Authentication (Direct)',
          status: 'error',
          error: (err as Error).message
        });
      }

      // Test 2: Test sites table access
      try {
        const { count, error } = await supabase
          .from('sites')
          .select('*', { count: 'exact', head: true });
        
        tests.push({
          name: 'Sites Table Access',
          status: error ? 'failed' : 'success',
          data: { count },
          error: error?.message
        });
      } catch (err) {
        tests.push({
          name: 'Sites Table Access',
          status: 'error',
          error: (err as Error).message
        });
      }

      // Test 3: Test users table access
      try {
        const { count, error } = await supabase
          .from('users')
          .select('*', { count: 'exact', head: true });
        
        tests.push({
          name: 'Users Table Access',
          status: error ? 'failed' : 'success',
          data: { count },
          error: error?.message
        });
      } catch (err) {
        tests.push({
          name: 'Users Table Access',
          status: 'error',
          error: (err as Error).message
        });
      }

      // Test 4: Check database connection
      try {
        const { data, error } = await supabase
          .from('users')
          .select('id')
          .limit(1);
        tests.push({
          name: 'Database Connection',
          status: error ? 'failed' : 'success',
          data: { connected: !error },
          error: error?.message
        });
      } catch (err) {
        tests.push({
          name: 'Database Connection',
          status: 'error',
          error: (err as Error).message
        });
      }

      setResults(tests);
      setLoading(false);
    };

    runTests();
  }, [user, authLoading]);

  if (loading || authLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="animate-spin rounded-full h-32 w-32 border-b-2 border-blue-600"></div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 py-8">
      <div className="max-w-4xl mx-auto px-4">
        <h1 className="text-3xl font-bold text-gray-900 mb-8">Supabase Debug Page</h1>
        
        <div className="space-y-6">
          {results.map((result, index) => (
            <div key={index} className="bg-white shadow rounded-lg p-6">
              <div className="flex items-center justify-between mb-4">
                <h2 className="text-xl font-semibold text-gray-900">{result.name}</h2>
                <span className={`px-3 py-1 rounded-full text-sm font-medium ${
                  result.status === 'success' 
                    ? 'bg-green-100 text-green-800' 
                    : result.status === 'failed'
                    ? 'bg-red-100 text-red-800'
                    : 'bg-yellow-100 text-yellow-800'
                }`}>
                  {result.status.toUpperCase()}
                </span>
              </div>
              
              {result.error && (
                <div className="mb-4 p-4 bg-red-50 border border-red-200 rounded-md">
                  <p className="text-red-800 font-medium">Error:</p>
                  <p className="text-red-700">{result.error}</p>
                </div>
              )}
              
              {result.data && (
                <div className="p-4 bg-gray-50 border border-gray-200 rounded-md">
                  <p className="text-gray-800 font-medium mb-2">Data:</p>
                  <pre className="text-sm text-gray-700 overflow-auto">
                    {JSON.stringify(result.data, null, 2)}
                  </pre>
                </div>
              )}
            </div>
          ))}
        </div>
        
        <div className="mt-8">
          <a 
            href="/dashboard" 
            className="bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-md text-sm font-medium"
          >
            ダッシュボードに戻る
          </a>
        </div>
      </div>
    </div>
  );
}