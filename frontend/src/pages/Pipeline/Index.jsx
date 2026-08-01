import { useCallback, useEffect, useState } from 'react';
import { Plus } from 'lucide-react';
import AppShell from '../../components/Layout/AppShell';
import Button from '../../components/UI/Button';
import Select from '../../components/UI/Select';
import ForecastBar from '../../components/Pipeline/ForecastBar';
import KanbanColumn from '../../components/Pipeline/KanbanColumn';
import AddDealModal from '../../components/Pipeline/AddDealModal';
import DealDrawer from '../../components/Pipeline/DealDrawer';
import { pipelineService } from '../../services/pipelineService';
import { dealService } from '../../services/dealService';
import { useAuth } from '../../contexts/AuthContext';

export default function PipelineIndex() {
  const { isReadOnly } = useAuth();
  const [pipelines, setPipelines] = useState([]);
  const [pipelineId, setPipelineId] = useState(null);
  const [deals, setDeals] = useState([]);
  const [forecast, setForecast] = useState(null);
  const [loading, setLoading] = useState(true);
  const [addOpen, setAddOpen] = useState(false);
  const [drawerDealId, setDrawerDealId] = useState(null);
  const [draggedDeal, setDraggedDeal] = useState(null);

  useEffect(() => {
    pipelineService.list().then((data) => {
      setPipelines(data);
      setPipelineId(data[0]?.id ?? null);
    });
  }, []);

  const currentPipeline = pipelines.find((p) => p.id === pipelineId);

  const fetchData = useCallback(() => {
    if (!pipelineId) return;
    setLoading(true);

    return Promise.all([
      dealService.list({ pipeline_id: pipelineId }),
      dealService.forecast(pipelineId),
    ])
      .then(([dealData, forecastData]) => {
        setDeals(dealData);
        setForecast(forecastData);
      })
      .finally(() => setLoading(false));
  }, [pipelineId]);

  useEffect(() => {
    fetchData();
  }, [fetchData]);

  const handleDrop = async (e, stage) => {
    e.preventDefault();
    if (!draggedDeal || draggedDeal.stage.id === stage.id) return;

    setDeals((prev) => prev.map((d) => (d.id === draggedDeal.id ? { ...d, stage: { ...stage } } : d)));
    await dealService.move(draggedDeal.id, stage.id);
    fetchData();
  };

  return (
    <AppShell
      title="Pipeline"
      description="Track deals from prospect to close"
      actions={
        <>
          {pipelines.length > 1 && (
            <Select value={pipelineId ?? ''} onChange={(e) => setPipelineId(Number(e.target.value))} className="h-9 text-sm">
              {pipelines.map((p) => (
                <option key={p.id} value={p.id}>
                  {p.name}
                </option>
              ))}
            </Select>
          )}
          {!isReadOnly && (
            <Button size="sm" onClick={() => setAddOpen(true)}>
              <Plus strokeWidth={1.5} className="size-3.5" />
              Add Deal
            </Button>
          )}
        </>
      }
    >
      <div className="space-y-6">
        <ForecastBar forecast={forecast} />

        {loading || !currentPipeline ? (
          <div className="flex h-64 items-center justify-center text-sm text-slate-400">Loading pipeline&hellip;</div>
        ) : (
          <div className="flex gap-4 overflow-x-auto pb-4">
            {currentPipeline.stages.map((stage) => (
              <KanbanColumn
                key={stage.id}
                stage={stage}
                deals={deals.filter((d) => d.stage.id === stage.id)}
                onDragStart={(e, deal) => setDraggedDeal(deal)}
                onDrop={handleDrop}
                onCardClick={(deal) => setDrawerDealId(deal.id)}
                readOnly={isReadOnly}
              />
            ))}
          </div>
        )}
      </div>

      {currentPipeline && (
        <AddDealModal
          open={addOpen}
          onClose={() => setAddOpen(false)}
          onCreated={fetchData}
          pipelineId={currentPipeline.id}
          defaultStageId={currentPipeline.stages[0]?.id}
        />
      )}

      <DealDrawer dealId={drawerDealId} open={drawerDealId !== null} onClose={() => setDrawerDealId(null)} onUpdated={fetchData} />
    </AppShell>
  );
}
