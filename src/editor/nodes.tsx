import { memo } from 'react';
import { Handle, Position, type Node, type NodeProps } from '@xyflow/react';
import { getFood } from '../data/foods';
import type { GraphNode, IngredientNode, StepNode } from '../data/types';
import { FoodIcon } from '../components/FoodIcon';
import { Icon } from '../components/Icon';
import { actionIcon, formatAmount, formatMinutes, ingredientName, stepDetails, stepLabel } from '../lib/recipe';

export interface NodeData extends Record<string, unknown> {
  node: GraphNode;
  /** Not (yet) connected to the finished dish. */
  loose?: boolean;
  /** Part of the current selection ("Was passiert damit?"). */
  picked?: boolean;
  /** A block is being dragged onto this one and would connect. */
  target?: boolean;
  /** Result only: name and live numbers. */
  title?: string;
  minutes?: number;
  kcal?: number;
}

export type FlowNode = Node<NodeData>;

function classes(base: string, data: NodeData) {
  return [base, data.picked && 'is-picked', data.loose && 'is-loose', data.target && 'is-target'].filter(Boolean).join(' ');
}

function Check() {
  return (
    <span className="fnode-check" aria-hidden="true">
      <Icon name="check" size={12} strokeWidth={3} />
    </span>
  );
}

function IngredientView({ data }: NodeProps<FlowNode>) {
  const node = data.node as IngredientNode;
  const category = getFood(node.foodId)?.category ?? 'pantry';
  return (
    <div className={classes(`fnode fnode-ingredient cat-${category}`, data)}>
      {data.picked && <Check />}
      <span className="fnode-icon">
        <FoodIcon foodId={node.foodId} size={28} />
      </span>
      <span className="fnode-text">
        <span className="fnode-name">{ingredientName(node)}</span>
        <span className="fnode-sub">{formatAmount(node)}</span>
      </span>
      <Handle type="source" position={Position.Right} className="fnode-port" />
    </div>
  );
}

function StepView({ data }: NodeProps<FlowNode>) {
  const node = data.node as StepNode;
  const icon = actionIcon(node.action);
  const details = stepDetails(node);
  return (
    <div className={classes('fnode fnode-step', data)}>
      {data.picked && <Check />}
      <Handle type="target" position={Position.Left} className="fnode-port" />
      <span className="fnode-step-body">
        {icon ? <img src={icon} alt="" width={24} height={24} /> : <span className="fnode-step-dot" />}
        <span className="fnode-text">
          <span className="fnode-name">{stepLabel(node)}</span>
          {details && <span className="fnode-sub">{details}</span>}
        </span>
      </span>
      <Handle type="source" position={Position.Right} className="fnode-port" />
    </div>
  );
}

function ResultView({ data }: NodeProps<FlowNode>) {
  return (
    <div className={classes('fnode fnode-result', data)}>
      <Handle type="target" position={Position.Left} className="fnode-port" />
      <span className="fnode-result-icon">
        <Icon name="hat" size={22} strokeWidth={2} />
      </span>
      <span className="fnode-text">
        <span className="fnode-name">{data.title || 'Dein Gericht'}</span>
        <span className="fnode-stats">
          {data.minutes ? (
            <span>
              <Icon name="clock" size={12} strokeWidth={2.6} /> {formatMinutes(data.minutes)}
            </span>
          ) : null}
          {data.kcal ? <span>{Math.round(data.kcal)} kcal/Port.</span> : null}
          {!data.minutes && !data.kcal && <span>fertig</span>}
        </span>
      </span>
    </div>
  );
}

export const nodeTypes = {
  ingredient: memo(IngredientView),
  step: memo(StepView),
  result: memo(ResultView),
};
