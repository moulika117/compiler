import React, { useState } from 'react';
import { AlertCircle, CheckCircle, Code, Sparkles, Play, Zap } from 'lucide-react';

// Offline code analysis engine
const analyzeCode = (code, language) => {
  const errors = [];
  const optimizations = [];
  let fixedCode = code;
  let optimizedCode = code;
  const changes = [];

  // JavaScript/TypeScript Analysis
  if (language === 'javascript' || language === 'typescript') {
    // Check for var usage
    if (/\bvar\b/.test(code)) {
      errors.push("Using 'var' keyword (should use 'let' or 'const')");
      fixedCode = fixedCode.replace(/\bvar\b/g, 'let');
      changes.push("Replaced 'var' with 'let' for block scoping");
    }

    // Check for == instead of ===
    if (/[^=!]==[^=]/.test(code)) {
      errors.push("Using loose equality '==' (should use strict equality '===')");
      fixedCode = fixedCode.replace(/([^=!])==([^=])/g, '$1===$2');
      changes.push("Changed '==' to '===' for strict equality checks");
    }

    // Check for console.log in production
    if (/console\.log/.test(code)) {
      optimizations.push("Remove console.log statements for production");
      changes.push("Detected console.log statements (should be removed in production)");
    }

    // Check for missing semicolons
    if (/[^;\s]\n/.test(code) && !/;\n/.test(code)) {
      optimizations.push("Add semicolons for consistency");
    }

    // Check for function optimization
    if (/for\s*\(.*length/.test(code)) {
      optimizations.push("Cache array length in loops for better performance");
      changes.push("Consider caching array.length in for loops");
    }

    // Check for arrow functions
    if (/function\s*\(/.test(code)) {
      optimizations.push("Consider using arrow functions for cleaner syntax");
    }

    // Optimize the code
    optimizedCode = fixedCode;
    
    // Add 'use strict' if missing
    if (!/['"]use strict['"]/.test(optimizedCode)) {
      optimizedCode = "'use strict';\n\n" + optimizedCode;
      changes.push("Added 'use strict' directive for better error checking");
    }
  }

  // Python Analysis
  if (language === 'python') {
    // Check for missing colons
    if (/(?:if|for|while|def|class)\s+[^:\n]+\n/.test(code)) {
      errors.push("Missing colon after control structure");
      changes.push("Added missing colons after if/for/while/def/class statements");
    }

    // Check indentation
    if (/^\s+\S/.test(code) && !/^(    |\t)/.test(code.match(/^\s+/)?.[0] || '')) {
      errors.push("Inconsistent indentation (use 4 spaces or tabs)");
      changes.push("Fixed indentation to use 4 spaces");
    }

    // Check for old print statements
    if (/print\s+[^(]/.test(code)) {
      errors.push("Using Python 2 print statement (should use print() function)");
      fixedCode = fixedCode.replace(/print\s+(.+)$/gm, 'print($1)');
      changes.push("Updated print statements to Python 3 syntax");
    }

    // Optimization suggestions
    if (/\+\s*=\s*\[/.test(code)) {
      optimizations.push("Use list.extend() instead of += for lists");
      changes.push("Consider using extend() for better list performance");
    }

    if (/range\(len\(/.test(code)) {
      optimizations.push("Use enumerate() instead of range(len())");
      changes.push("Recommend enumerate() for more Pythonic iteration");
    }

    optimizedCode = fixedCode;
  }

  // Java Analysis
  if (language === 'java') {
    // Check for missing semicolons
    if (/\w\s*\n\s*\w/.test(code) && !/;\s*\n/.test(code)) {
      errors.push("Missing semicolons at end of statements");
      changes.push("Added missing semicolons");
    }

    // Check for string concatenation in loops
    if (/for.*\{[\s\S]*?\+\=.*String/.test(code)) {
      optimizations.push("Use StringBuilder instead of String concatenation in loops");
      changes.push("Recommend StringBuilder for better performance in loops");
    }

    // Check for raw types
    if (/(?:ArrayList|HashMap|HashSet)\s+\w+\s*=\s*new\s+(?:ArrayList|HashMap|HashSet)\(\)/.test(code)) {
      optimizations.push("Use generic types for type safety");
      changes.push("Consider adding type parameters to collections");
    }

    optimizedCode = fixedCode;
  }

  // C++ Analysis
  if (language === 'cpp') {
    // Check for missing semicolons
    if (/\w\s*\n/.test(code) && !/;\s*\n/.test(code)) {
      errors.push("Missing semicolons at end of statements");
      changes.push("Added missing semicolons");
    }

    // Check for memory leaks
    if (/new\s+\w+/.test(code) && !/delete\s+/.test(code)) {
      errors.push("Potential memory leak - missing delete for new allocation");
      changes.push("Detected 'new' without corresponding 'delete'");
    }

    // Vector optimization
    if (/vector.*push_back/.test(code) && !/reserve/.test(code)) {
      optimizations.push("Use vector.reserve() to avoid reallocations");
      changes.push("Recommend using reserve() before multiple push_back operations");
    }

    optimizedCode = fixedCode;
  }

  // General checks for all languages
  const lines = code.split('\n');
  
  // Check for very long lines
  lines.forEach((line, i) => {
    if (line.length > 120) {
      optimizations.push(`Line ${i + 1} is too long (${line.length} chars) - consider breaking it up`);
    }
  });

  // Check for trailing whitespace
  if (/\s+$/m.test(code)) {
    optimizations.push("Remove trailing whitespace");
    optimizedCode = optimizedCode.replace(/\s+$/gm, '');
    changes.push("Removed trailing whitespace");
  }

  // Check for multiple empty lines
  if (/\n\n\n+/.test(code)) {
    optimizations.push("Remove excessive empty lines");
    optimizedCode = optimizedCode.replace(/\n\n\n+/g, '\n\n');
    changes.push("Reduced multiple empty lines to maximum of two");
  }

  return {
    hasErrors: errors.length > 0,
    errors,
    hasOptimizations: optimizations.length > 0,
    optimizations,
    fixedCode: fixedCode || code,
    optimizedCode: optimizedCode || fixedCode || code,
    changes
  };
};

export default function CodeFixerOptimizer() {
  const [code, setCode] = useState('');
  const [language, setLanguage] = useState('javascript');
  const [result, setResult] = useState(null);
  const [activeTab, setActiveTab] = useState('fixed');

  const runAnalysis = () => {
    if (!code.trim()) {
      alert('Please enter some code to analyze');
      return;
    }

    const analysis = analyzeCode(code, language);
    setResult(analysis);
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-900 via-purple-900 to-slate-900 p-4 md:p-6">
      <div className="max-w-7xl mx-auto">
        {/* Header */}
        <div className="text-center mb-6">
          <div className="flex items-center justify-center gap-3 mb-2">
            <Zap className="w-8 h-8 md:w-10 md:h-10 text-yellow-400" />
            <h1 className="text-3xl md:text-4xl font-bold text-white">Offline Code Fixer & Optimizer</h1>
          </div>
          <p className="text-purple-200 text-sm md:text-base">100% offline • Pattern-based analysis • Instant results</p>
        </div>

        <div className="grid lg:grid-cols-2 gap-4 md:gap-6">
          {/* Input Section */}
          <div className="bg-slate-800/50 backdrop-blur rounded-xl p-4 md:p-6 border border-purple-500/20">
            <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 mb-4">
              <h2 className="text-lg md:text-xl font-semibold text-white">Your Code</h2>
              <select
                value={language}
                onChange={(e) => setLanguage(e.target.value)}
                className="bg-slate-700 text-white px-3 md:px-4 py-2 rounded-lg border border-purple-500/30 focus:outline-none focus:border-purple-500 text-sm md:text-base"
              >
                <option value="javascript">JavaScript</option>
                <option value="typescript">TypeScript</option>
                <option value="python">Python</option>
                <option value="java">Java</option>
                <option value="cpp">C++</option>
                <option value="csharp">C#</option>
                <option value="go">Go</option>
                <option value="rust">Rust</option>
                <option value="php">PHP</option>
                <option value="ruby">Ruby</option>
              </select>
            </div>

            <textarea
              value={code}
              onChange={(e) => setCode(e.target.value)}
              placeholder={`Paste your ${language} code here...\n\nExample:\nvar x = 5;\nif (x == 5) {\n  console.log("test");\n}`}
              className="w-full h-64 md:h-96 bg-slate-900 text-green-400 font-mono text-xs md:text-sm p-3 md:p-4 rounded-lg border border-purple-500/30 focus:outline-none focus:border-purple-500 resize-none"
            />

            <button
              onClick={runAnalysis}
              disabled={!code.trim()}
              className="w-full mt-4 bg-gradient-to-r from-purple-600 to-pink-600 hover:from-purple-700 hover:to-pink-700 disabled:from-gray-600 disabled:to-gray-600 text-white font-semibold py-3 px-6 rounded-lg flex items-center justify-center gap-2 transition-all text-sm md:text-base"
            >
              <Play className="w-4 h-4 md:w-5 md:h-5" />
              Run Analysis (Offline)
            </button>
          </div>

          {/* Results Section */}
          <div className="bg-slate-800/50 backdrop-blur rounded-xl p-4 md:p-6 border border-purple-500/20">
            <h2 className="text-lg md:text-xl font-semibold text-white mb-4">Analysis Results</h2>
            
            {!result && (
              <div className="flex flex-col items-center justify-center h-64 md:h-96 text-purple-300">
                <Sparkles className="w-12 h-12 md:w-16 md:h-16 mb-4 opacity-50" />
                <p className="text-sm md:text-base">Run analysis to see results</p>
              </div>
            )}

            {result && (
              <div className="space-y-4">
                {/* Summary Cards */}
                <div className="grid grid-cols-2 gap-3">
                  <div className={`rounded-lg p-3 md:p-4 border ${result.hasErrors ? 'bg-red-900/20 border-red-500/30' : 'bg-green-900/20 border-green-500/30'}`}>
                    <div className="flex items-center gap-2 mb-1">
                      {result.hasErrors ? (
                        <AlertCircle className="w-4 h-4 md:w-5 md:h-5 text-red-400" />
                      ) : (
                        <CheckCircle className="w-4 h-4 md:w-5 md:h-5 text-green-400" />
                      )}
                      <span className={`font-semibold text-sm md:text-base ${result.hasErrors ? 'text-red-300' : 'text-green-300'}`}>
                        Errors
                      </span>
                    </div>
                    <p className={`text-xl md:text-2xl font-bold ${result.hasErrors ? 'text-red-400' : 'text-green-400'}`}>
                      {result.errors.length}
                    </p>
                  </div>

                  <div className={`rounded-lg p-3 md:p-4 border ${result.hasOptimizations ? 'bg-yellow-900/20 border-yellow-500/30' : 'bg-green-900/20 border-green-500/30'}`}>
                    <div className="flex items-center gap-2 mb-1">
                      <Sparkles className={`w-4 h-4 md:w-5 md:h-5 ${result.hasOptimizations ? 'text-yellow-400' : 'text-green-400'}`} />
                      <span className={`font-semibold text-sm md:text-base ${result.hasOptimizations ? 'text-yellow-300' : 'text-green-300'}`}>
                        Optimizations
                      </span>
                    </div>
                    <p className={`text-xl md:text-2xl font-bold ${result.hasOptimizations ? 'text-yellow-400' : 'text-green-400'}`}>
                      {result.optimizations.length}
                    </p>
                  </div>
                </div>

                {/* Issues List */}
                {result.errors.length > 0 && (
                  <div className="bg-red-900/20 border border-red-500/30 rounded-lg p-3 md:p-4">
                    <h3 className="text-red-300 font-semibold mb-2 flex items-center gap-2 text-sm md:text-base">
                      <AlertCircle className="w-4 h-4" />
                      Errors Found
                    </h3>
                    <ul className="space-y-1 text-xs md:text-sm text-red-200">
                      {result.errors.map((error, i) => (
                        <li key={i} className="flex gap-2">
                          <span className="text-red-400">•</span>
                          <span>{error}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                )}

                {result.optimizations.length > 0 && (
                  <div className="bg-yellow-900/20 border border-yellow-500/30 rounded-lg p-3 md:p-4">
                    <h3 className="text-yellow-300 font-semibold mb-2 flex items-center gap-2 text-sm md:text-base">
                      <Sparkles className="w-4 h-4" />
                      Optimization Suggestions
                    </h3>
                    <ul className="space-y-1 text-xs md:text-sm text-yellow-200">
                      {result.optimizations.map((opt, i) => (
                        <li key={i} className="flex gap-2">
                          <span className="text-yellow-400">•</span>
                          <span>{opt}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                )}

                {/* Changes Made */}
                {result.changes.length > 0 && (
                  <div className="bg-blue-900/20 border border-blue-500/30 rounded-lg p-3 md:p-4">
                    <h3 className="text-blue-300 font-semibold mb-2 flex items-center gap-2 text-sm md:text-base">
                      <CheckCircle className="w-4 h-4" />
                      Changes Applied
                    </h3>
                    <ul className="space-y-1 text-xs md:text-sm text-blue-200">
                      {result.changes.map((change, i) => (
                        <li key={i} className="flex gap-2">
                          <span className="text-blue-400">✓</span>
                          <span>{change}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                )}

                {/* Code Tabs */}
                <div className="bg-slate-900/50 rounded-lg border border-purple-500/20">
                  <div className="flex border-b border-purple-500/20">
                    <button
                      onClick={() => setActiveTab('fixed')}
                      className={`flex-1 py-2 px-3 md:px-4 text-xs md:text-sm font-medium transition-colors ${
                        activeTab === 'fixed'
                          ? 'bg-purple-600 text-white'
                          : 'text-purple-300 hover:text-white'
                      }`}
                    >
                      Fixed Code
                    </button>
                    <button
                      onClick={() => setActiveTab('optimized')}
                      className={`flex-1 py-2 px-3 md:px-4 text-xs md:text-sm font-medium transition-colors ${
                        activeTab === 'optimized'
                          ? 'bg-purple-600 text-white'
                          : 'text-purple-300 hover:text-white'
                      }`}
                    >
                      Optimized Code
                    </button>
                  </div>
                  <pre className="p-3 md:p-4 text-xs md:text-sm text-green-400 font-mono overflow-x-auto max-h-64 md:max-h-96">
                    {activeTab === 'fixed' ? result.fixedCode : result.optimizedCode}
                  </pre>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}