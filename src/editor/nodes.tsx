import { memo } from 'react';
import { Handle, Position, type Node, type NodeProps } from '@xyflow/react';
import { getFood } from '../data/foods';
import type { GraphNode, IngredientNode, StepNode } from '../data/types';
import { FoodIcon } from '../components/FoodIcon';
import { Icon } from '../components/Icon';
import { actionIcon, formatAmount, ingredientName, stepDetails, stepLabel } from '../lib/recipe';

export interface NodeData extends Record<string, unknown> {
  node: GraphNode;
  /** Not (yet) connected to the finished dish. */
  loose?: boolean;
  title?: string;
}

export type FlowNode = Node<NodeData>;

function IngredientView({ data, selected }: NodeProps<FlowNode>) {
  const node = data.node as IngredientNode;
  const category = getFood(node.foodId)?.category ?? 'pantry';
  return (
    <div className={`fnode fnode-ingredient cat-${category}${selected ? ' is-selected' : ''}${data.loose ? ' is-loose' : ''}`}>
      <span className="fnode-icon">
        <FoodIcon foodId={node.foodId} size={30} />
      </span>
      <span className="fnode-text">
        <span className="fnode-name">{ingredientName(node)}</span>
        <span className="fnode-sub">{formatAmount(node)}</span>
      </span>
      <Handle type="source" position={Position.Right} className="fnode-port" />
    </div>
  );
}

function StepView({ data, selected }: NodeProps<FlowNode>) {
  const node = data.node as StepNode;
  const icon = actionIcon(node.action);
  const details = stepDetails(node);
  return (
    <div className={`fnode fnode-step${selected ? ' is-selected' : ''}${data.loose ? ' is-loose' : ''}`}>
      <Handle type="target" position={Position.Left} className="fnode-port" />
      <span className="fnode-head">Funktion</span>
      <span className="fnode-step-body">
        {icon ? <img src={icon} alt="" width={26} height={26} /> : <span className="fnode-step-dot" />}
        <span className="fnode-text">
          <span className="fnode-name">{stepLabel(node)}</span>
          {details && <span className="fnode-sub">{details}</span>}
        </span>
      </span>
      <Handle type="source" position={Position.Right} className="fnode-port" />
    </div>
  );
}

function ResultView({ data, selected }: NodeProps<FlowNode>) {
  return (
    <div className={`fnode fnode-result${selected ? ' is-selected' : ''}`}>
      <Handle type="target" position={Position.Left} className="fnode-port" />
      <span className="fnode-result-icon">
        <Icon name="hat" size={22} strokeWidth={2} />
      </span>
      <span className="fnode-text">
        <span className="fnode-head-inline">Fertig</span>
        <span className="fnode-name">{data.title || 'Dein Gericht'}</span>
      </span>
    </div>
  );
}

export const nodeTypes = {
  ingredient: memo(IngredientView),
  step: memo(StepView),
  result: memo(ResultView),
};
