import { useState } from "react";
import { XMarkIcon, SparklesIcon, PaperAirplaneIcon } from "@heroicons/react/24/outline";
import toast from "react-hot-toast";

export default function AITaskAssistant({ isOpen, onClose, onTaskGenerated }) {
  const [prompt, setPrompt] = useState("");
  const [isGenerating, setIsGenerating] = useState(false);
  const [generatedTask, setGeneratedTask] = useState(null);

  const handleGenerateTask = async () => {
    if (!prompt.trim()) {
      toast.error("Please enter a task description");
      return;
    }

    setIsGenerating(true);
    
    try {
      // Simulate AI task generation (replace with actual OpenAI API call)
      await new Promise(resolve => setTimeout(resolve, 1500));
      
      // Parse the prompt and generate task details
      const task = parsePromptToTask(prompt);
      setGeneratedTask(task);
      toast.success("Task generated successfully!");
    } catch (error) {
      console.error("Error generating task:", error);
      toast.error("Failed to generate task. Please try again.");
    } finally {
      setIsGenerating(false);
    }
  };

  const parsePromptToTask = (promptText) => {
    // Smart parsing logic to extract task details from natural language
    const lowerPrompt = promptText.toLowerCase();
    // Detect priority
    let priority = "medium";
    if (lowerPrompt.includes("critical")) {
      priority = "critical";
    } else if (lowerPrompt.includes("high priority") || lowerPrompt.includes("important")) {
      priority = "high";
    } else if (lowerPrompt.includes("low priority") || lowerPrompt.includes("when possible")) {
      priority = "low";
    }
    // Remove "urgent" references and keep only "critical" as it matches the backend model

    // Detect due date
    let dueDate = "";
    const today = new Date();
    if (lowerPrompt.includes("today")) {
      dueDate = today.toISOString().split('T')[0];
    } else if (lowerPrompt.includes("tomorrow")) {
      const tomorrow = new Date(today);
      tomorrow.setDate(tomorrow.getDate() + 1);
      dueDate = tomorrow.toISOString().split('T')[0];
    } else if (lowerPrompt.includes("next week")) {
      const nextWeek = new Date(today);
      nextWeek.setDate(nextWeek.getDate() + 7);
      dueDate = nextWeek.toISOString().split('T')[0];
    }

    // Extract estimated hours
    let estimatedHours = 0;
    const hoursMatch = promptText.match(/(\d+)\s*(hour|hr|hours|hrs)/i);
    if (hoursMatch) {
      estimatedHours = parseInt(hoursMatch[1]);
    }

    // Extract tags
    const tags = [];
    if (lowerPrompt.includes("bug") || lowerPrompt.includes("fix")) tags.push("bug");
    if (lowerPrompt.includes("feature")) tags.push("feature");
    if (lowerPrompt.includes("ui") || lowerPrompt.includes("design")) tags.push("ui");
    if (lowerPrompt.includes("api") || lowerPrompt.includes("backend")) tags.push("backend");
    if (lowerPrompt.includes("frontend")) tags.push("frontend");

    // Clean up the title
    let title = promptText;
    // Remove time-related phrases
    title = title.replace(/\b(today|tomorrow|next week|urgent|asap|high priority|low priority)\b/gi, '');
    // Remove hour mentions
    title = title.replace(/\d+\s*(hour|hr|hours|hrs)/gi, '');
    // Clean up extra spaces
    title = title.replace(/\s+/g, ' ').trim();
    // Capitalize first letter
    title = title.charAt(0).toUpperCase() + title.slice(1);

    return {
      title: title || "New Task",
      description: `Task created via AI Assistant:\n${promptText}`,
      priority,
      dueDate,
      estimatedHours,
      tags,
      status: "todo",
    };
  };

  const handleUseTask = () => {
    if (generatedTask) {
      onTaskGenerated(generatedTask);
      handleClose();
    }
  };

  const handleClose = () => {
    setPrompt("");
    setGeneratedTask(null);
    onClose();
  };

  const examplePrompts = [
    "Create a high priority task to fix the login bug today",
    "Add a new feature for user profile page, 4 hours, next week",
    "Design UI for dashboard, low priority",
  ];

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 overflow-y-auto">
      <div className="flex items-center justify-center min-h-screen px-4 pt-4 pb-20 text-center sm:p-0">
        {/* Background overlay */}
        <div
          className="fixed inset-0 transition-opacity bg-gray-500 bg-opacity-75"
          onClick={handleClose}
        ></div>

        {/* Modal panel */}
        <div className="relative inline-block w-full max-w-2xl px-4 pt-5 pb-4 overflow-hidden text-left align-bottom transition-all transform bg-white rounded-lg shadow-xl sm:my-8 sm:align-middle sm:p-6">
          {/* Header */}
          <div className="flex items-center justify-between mb-6">
            <div className="flex items-center space-x-3">
              <div className="p-2 bg-gradient-to-r from-blue-500 to-purple-600 rounded-lg">
                <SparklesIcon className="w-6 h-6 text-white" />
              </div>
              <div>
                <h3 className="text-lg font-semibold text-gray-900">
                  AI Task Assistant
                </h3>
                <p className="text-sm text-gray-500">
                  Describe your task in natural language
                </p>
              </div>
            </div>
            <button
              onClick={handleClose}
              className="text-gray-400 hover:text-gray-600"
            >
              <XMarkIcon className="w-6 h-6" />
            </button>
          </div>

          {/* Main Content */}
          <div className="space-y-6">
            {/* Input Area */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                What needs to be done?
              </label>
              <div className="relative">
                <textarea
                  value={prompt}
                  onChange={(e) => setPrompt(e.target.value)}
                  placeholder="E.g., 'Create a high priority task to fix the authentication bug, should take 3 hours, due tomorrow'"
                  rows={4}
                  className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent resize-none"
                  disabled={isGenerating}
                />
              </div>
            </div>

            {/* Example Prompts */}
            {!generatedTask && (
              <div>
                <p className="text-xs font-medium text-gray-700 mb-2">
                  💡 Try these examples:
                </p>
                <div className="space-y-2">
                  {examplePrompts.map((example, index) => (
                    <button
                      key={index}
                      onClick={() => setPrompt(example)}
                      className="w-full text-left px-3 py-2 text-sm text-gray-600 bg-gray-50 hover:bg-gray-100 rounded-lg transition-colors"
                    >
                      {example}
                    </button>
                  ))}
                </div>
              </div>
            )}

            {/* Generated Task Preview */}
            {generatedTask && (
              <div className="p-4 bg-gradient-to-r from-blue-50 to-purple-50 rounded-lg border border-blue-200">
                <h4 className="text-sm font-semibold text-gray-900 mb-3 flex items-center">
                  <SparklesIcon className="w-4 h-4 mr-2 text-blue-600" />
                  Generated Task
                </h4>
                <div className="space-y-2">
                  <div>
                    <span className="text-xs font-medium text-gray-600">Title:</span>
                    <p className="text-sm font-medium text-gray-900">{generatedTask.title}</p>
                  </div>
                  <div>
                    <span className="text-xs font-medium text-gray-600">Description:</span>
                    <p className="text-sm text-gray-700">{generatedTask.description}</p>
                  </div>
                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <span className="text-xs font-medium text-gray-600">Priority:</span>
                      <p className={`text-sm font-medium ${
                        generatedTask.priority === 'critical' ? 'text-red-600' :
                        generatedTask.priority === 'high' ? 'text-orange-600' :
                        generatedTask.priority === 'medium' ? 'text-yellow-600' :
                        'text-green-600'
                      }`}>
                        {generatedTask.priority.toUpperCase()}
                      </p>
                    </div>
                    {generatedTask.dueDate && (
                      <div>
                        <span className="text-xs font-medium text-gray-600">Due Date:</span>
                        <p className="text-sm text-gray-900">{generatedTask.dueDate}</p>
                      </div>
                    )}
                  </div>
                  {generatedTask.estimatedHours > 0 && (
                    <div>
                      <span className="text-xs font-medium text-gray-600">Estimated Hours:</span>
                      <p className="text-sm text-gray-900">{generatedTask.estimatedHours}h</p>
                    </div>
                  )}
                  {generatedTask.tags.length > 0 && (
                    <div>
                      <span className="text-xs font-medium text-gray-600">Tags:</span>
                      <div className="flex flex-wrap gap-1 mt-1">
                        {generatedTask.tags.map((tag) => (
                          <span
                            key={tag}
                            className="px-2 py-1 text-xs font-medium bg-blue-100 text-blue-800 rounded-full"
                          >
                            {tag}
                          </span>
                        ))}
                      </div>
                    </div>
                  )}
                </div>
              </div>
            )}

            {/* Action Buttons */}
            <div className="flex justify-end space-x-3 pt-4">
              <button
                onClick={handleClose}
                className="px-4 py-2 text-sm font-medium text-gray-700 bg-white border border-gray-300 rounded-lg hover:bg-gray-50"
                disabled={isGenerating}
              >
                Cancel
              </button>
              {generatedTask ? (
                <button
                  onClick={handleUseTask}
                  className="px-4 py-2 text-sm font-medium text-white bg-gradient-to-r from-blue-600 to-purple-600 rounded-lg hover:from-blue-700 hover:to-purple-700"
                >
                  Use This Task
                </button>
              ) : (
                <button
                  onClick={handleGenerateTask}
                  disabled={isGenerating || !prompt.trim()}
                  className="px-4 py-2 text-sm font-medium text-white bg-gradient-to-r from-blue-600 to-purple-600 rounded-lg hover:from-blue-700 hover:to-purple-700 disabled:opacity-50 disabled:cursor-not-allowed flex items-center space-x-2"
                >
                  {isGenerating ? (
                    <>
                      <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
                      <span>Generating...</span>
                    </>
                  ) : (
                    <>
                      <PaperAirplaneIcon className="w-4 h-4" />
                      <span>Generate Task</span>
                    </>
                  )}
                </button>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
