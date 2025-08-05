import React, { useEffect, useMemo, useState } from "react";
import { useUserPrefs } from "../../contexts/UserPrefsContext.jsx";
import Button from "../../components/ui/Button.jsx";
import { Card } from "../../components/ui/Card.jsx";
import Select from "../../components/ui/Select.jsx";
import Input from "../../components/ui/Input.jsx";
import PageScaffold from "../../components/layout/PageScaffold";
import Toolbar from "../../components/layout/Toolbar";
import { templates, validateWorkflow, simulate, nodeLibrary, createEmptyWorkflow } from "../../utils/workflow.js";
import NodeInspector from "./components/NodeInspector.jsx";
import ConditionalBranches from "./ConditionalBranches.jsx";
import AdvancedWorkflowCanvas from "./components/AdvancedWorkflowCanvas.jsx";
import EnhancedTemplateLibrary from "./components/EnhancedTemplateLibrary.jsx";
import WorkflowValidationPanel from "./components/WorkflowValidationPanel.jsx";
import { listWorkflows, getWorkflow, saveWorkflow, deleteWorkflow } from "../../utils/workflowRepo.js";

// Advanced workflow designer components now integrated from Phase 4 completion
// Node palette functionality now integrated into AdvancedWorkflowCanvas

// Canvas and preview functionality now handled by AdvancedWorkflowCanvas and WorkflowValidationPanel

export default function WorkflowDesignerPage() {
  const { state, setFlag, trackEvent } = useUserPrefs();
  const enabled = state?.featureFlags?.enableWorkflowDesigner;
  const [workflows, setWorkflows] = useState([]);
  const [currentId, setCurrentId] = useState("");
  const [workflow, setWorkflow] = useState(createEmptyWorkflow());
  const [selectedNode, setSelectedNode] = useState(null);
  const [selectedEdge, setSelectedEdge] = useState(null);
  const [testInput, setTestInput] = useState("{}");
  const [newName, setNewName] = useState("");

  useEffect(() => {
    setWorkflows(listWorkflows());
  }, []);

  useEffect(() => {
    trackEvent("workflow_designer_opened", {});
  }, [trackEvent]);

  const toggleFlag = () => {
    setFlag("enableWorkflowDesigner", !enabled);
  };

  const onAddNodeFromPalette = (type) => {
    const schema = nodeLibrary()[type];
    if (!schema) return;
    const id = `${type}_${Math.random().toString(36).slice(2, 8)}`;
    const node = { id, type, label: schema.label || type, inputs: schema.inputs || [], outputs: schema.outputs || [], config: schema.defaultConfig || {}, position: { x: 0, y: 0 } };
    const next = { ...workflow, nodes: [...workflow.nodes, node] };
    // auto-link linearly for scaffold
    if (next.nodes.length > 1) {
      const prev = next.nodes[next.nodes.length - 2];
      next.edges = [...next.edges, { id: `e_${prev.id}_${node.id}`, from: { nodeId: prev.id, portId: prev.outputs?.[0]?.id || "out" }, to: { nodeId: node.id, portId: node.inputs?.[0]?.id || "in" } }];
    }
    setWorkflow(next);
  };

  const onApplyTemplate = (name) => {
    const t = templates().find((x) => x.name === name);
    if (!t) return;
    setWorkflow(t.workflow);
    setNewName(t.name);
    setSelectedNode(null);
    setSelectedEdge(null);
    trackEvent("workflow_template_applied", { name });
  };

  const onSave = () => {
    const id = currentId || `wf_${Math.random().toString(36).slice(2, 8)}`;
    const toSave = { ...workflow, id, name: workflow.name || newName || `Workflow ${workflows.length + 1}` };
    saveWorkflow(toSave);
    setCurrentId(id);
    setWorkflows(listWorkflows());
    trackEvent("workflow_saved", { id });
  };

  const onLoad = (id) => {
    const wf = getWorkflow(id);
    if (wf) {
      setWorkflow(wf);
      setCurrentId(id);
      setNewName(wf.name || "");
      trackEvent("workflow_loaded", { id });
    }
  };

  const onDelete = () => {
    if (!currentId) return;
    deleteWorkflow(currentId);
    setCurrentId("");
    setWorkflow(createEmptyWorkflow());
    setWorkflows(listWorkflows());
    setSelectedNode(null);
    setSelectedEdge(null);
    trackEvent("workflow_deleted", { id: currentId });
  };

  const testCtx = useMemo(() => {
    try { return JSON.parse(testInput || "{}"); } catch { return {}; }
  }, [testInput]);

  const onImport = async (file) => {
    try {
      const text = await file.text();
      const json = JSON.parse(text);
      const v = validateWorkflow(json);
      if (!v.ok) {
        alert("Invalid workflow JSON:\n" + v.errors.join("\n"));
        return;
      }
      setWorkflow(json);
      setNewName(json.name || "");
      setCurrentId(json.id || "");
      setSelectedNode(null);
      setSelectedEdge(null);
      trackEvent("workflow_imported", { id: json.id || null });
    } catch (e) {
      alert("Failed to import workflow: " + e.message);
    }
  };

  const onExport = () => {
    const data = { ...(workflow || {}), name: newName || workflow.name };
    const blob = new Blob([JSON.stringify(data, null, 2)], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `${data.name || data.id || "workflow"}.json`;
    a.click();
    URL.revokeObjectURL(url);
    trackEvent("workflow_exported", { id: data.id || null });
  };

  const applyNodeChange = (updatedNode) => {
    const nodes = workflow.nodes.map(n => n.id === updatedNode.id ? updatedNode : n);
    const next = { ...workflow, nodes };
    setWorkflow(next);
    setSelectedNode(updatedNode);
    trackEvent("workflow_node_updated", { id: updatedNode.id, type: updatedNode.type });
  };

  const applyEdgeCondition = (cond) => {
    if (!selectedEdge) return;
    const edges = workflow.edges.map(e => e.id === selectedEdge.id ? { ...e, condition: cond } : e);
    const next = { ...workflow, edges };
    setWorkflow(next);
    setSelectedEdge(edges.find(e => e.id === selectedEdge.id) || null);
    trackEvent("workflow_edge_condition_updated", { id: selectedEdge.id });
  };

  const clearEdgeCondition = () => {
    if (!selectedEdge) return;
    const edges = workflow.edges.map(e => e.id === selectedEdge.id ? { ...e, condition: undefined } : e);
    const next = { ...workflow, edges };
    setWorkflow(next);
    setSelectedEdge(edges.find(e => e.id === selectedEdge.id) || null);
    trackEvent("workflow_edge_condition_cleared", { id: selectedEdge.id });
  };

  if (!enabled) {
    return (
      <PageScaffold
        header={
          <Toolbar className="z-30">
            <div className="flex items-center justify-between">
              <h2 className="h2">Workflow Designer</h2>
              <div>
                <Button onClick={toggleFlag}>Enable Workflow Designer</Button>
              </div>
            </div>
          </Toolbar>
        }
      >
        <div className="bg-card border border-border rounded-xl shadow-sm">
          <div className="rhythm-card">
            <p className="body text-muted-foreground">
              This feature is currently disabled by default. Toggle the flag to enable it.
            </p>
          </div>
        </div>
      </PageScaffold>
    );
  }

  return (
    <PageScaffold
      header={
        <Toolbar className="z-30">
          <div className="flex items-center justify-between">
            <h2 className="h2">Workflow Designer</h2>
            <div className="flex items-center gap-2">
              <Button variant="outline" onClick={toggleFlag}>Disable</Button>
              <Button onClick={onSave}>Save</Button>
              <Button variant="outline" onClick={onExport}>Export JSON</Button>
              <label className="inline-flex items-center px-3 py-2 border border-border rounded-md cursor-pointer bg-background hover:bg-card text-sm focus-ring">
                <input type="file" accept=".json,application/json" className="hidden" onChange={(e) => e.target.files?.[0] && onImport(e.target.files[0])} />
                Import JSON
              </label>
              <Button variant="destructive" onClick={onDelete}>Delete</Button>
            </div>
          </div>
        </Toolbar>
      }
    >

      <div className="grid grid-cols-12 gap-6">
        <div className="col-span-12 md:col-span-3 space-y-6">
          <Card className="bg-card border border-border rounded-xl shadow-sm">
            <div className="rhythm-card space-y-2">
              <div className="section-label">Workflows</div>
              <Select value={currentId} onChange={(e) => onLoad(e.target.value)} className="w-full">
                <option value="">New workflow</option>
                {workflows.map((w) => (
                  <option key={w.id} value={w.id}>{w.name || w.id}</option>
                ))}
              </Select>
              <Input placeholder="Workflow name" value={newName} onChange={(e) => setNewName(e.target.value)} />
            </div>
          </Card>

          <Card className="bg-card border border-border rounded-xl shadow-sm">
            <div className="rhythm-card p-0">
              <EnhancedTemplateLibrary onApply={onApplyTemplate} />
            </div>
          </Card>
        </div>

        <div className="col-span-12 md:col-span-6 space-y-6">
          <Card className="bg-card border border-border rounded-xl shadow-sm">
            <div className="rhythm-card p-0">
              <AdvancedWorkflowCanvas
                workflow={workflow}
                setWorkflow={setWorkflow}
                onSelectNode={(n) => { setSelectedNode(n); setSelectedEdge(null); trackEvent("workflow_node_selected", { id: n.id }); }}
                onSelectEdge={(e) => { setSelectedEdge(e); setSelectedNode(null); trackEvent("workflow_edge_selected", { id: e.id }); }}
                onAddNode={onAddNodeFromPalette}
              />
            </div>
          </Card>

          <Card className="bg-card border border-border rounded-xl shadow-sm">
            <div className="rhythm-card p-0">
              <WorkflowValidationPanel 
                workflow={workflow} 
                onWorkflowChange={setWorkflow}
                testContext={testCtx}
              />
            </div>
          </Card>
        </div>

        <div className="col-span-12 md:col-span-3 space-y-6">
          {selectedNode ? (
            <Card className="bg-card border border-border rounded-xl shadow-sm">
              <div className="rhythm-card p-0">
                <NodeInspector
                  node={selectedNode}
                  onChange={applyNodeChange}
                  onClose={() => setSelectedNode(null)}
                />
              </div>
            </Card>
          ) : selectedEdge ? (
            <Card className="bg-card border border-border rounded-xl shadow-sm">
              <div className="rhythm-card p-0">
                <ConditionalBranches
                  edge={selectedEdge}
                  onChange={applyEdgeCondition}
                  onClear={clearEdgeCondition}
                />
              </div>
            </Card>
          ) : (
            <Card className="bg-card border border-border rounded-xl shadow-sm">
              <div className="rhythm-card body text-muted-foreground">
                Select a node or edge to edit its details.
              </div>
            </Card>
          )}

          <Card className="bg-card border border-border rounded-xl shadow-sm">
            <div className="rhythm-card space-y-2">
              <div className="section-label">Test context (JSON)</div>
              <textarea className="w-full h-32 text-sm font-mono border border-border rounded-md bg-background text-foreground focus:outline-none focus:ring-2 focus:ring-ring focus:border-ring transition-colors p-2" value={testInput} onChange={(e) => setTestInput(e.target.value)} />
            </div>
          </Card>
        </div>
      </div>
    </PageScaffold>
  );
}
