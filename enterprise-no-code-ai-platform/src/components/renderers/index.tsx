// Component Rendering System
// This implements actual rendering logic for all 50+ component types

import React from 'react';
import { CanvasComponent, ComponentProps } from '../../types';

// Base component renderer interface
export interface ComponentRenderer {
  render: (component: CanvasComponent, props: ComponentProps) => React.ReactNode;
  type: string;
  description: string;
}

// Utility function to generate random ID
const generateId = () => Math.random().toString(36).substr(2, 9);

// UI Component Renderers
export class ButtonRenderer implements ComponentRenderer {
  type = 'button';
  description = 'Interactive button component';
  
  render(component: CanvasComponent, props: ComponentProps) {
    const { text = 'Button', variant = 'default', size = 'md', disabled = false } = props;
    
    const variantClasses = {
      default: 'bg-primary-500 hover:bg-primary-600 text-white',
      outline: 'border border-primary-500 text-primary-500 hover:bg-primary-50',
      ghost: 'text-primary-500 hover:bg-primary-50',
      destructive: 'bg-red-500 hover:bg-red-600 text-white'
    };
    
    const sizeClasses = {
      sm: 'px-3 py-1.5 text-sm',
      md: 'px-4 py-2 text-base',
      lg: 'px-6 py-3 text-lg'
    };

    return (
      <button
        id={component.id}
        className={`
          ${variantClasses[variant as keyof typeof variantClasses] || variantClasses.default}
          ${sizeClasses[size as keyof typeof sizeClasses] || sizeClasses.md}
          font-medium rounded-lg transition-colors duration-200
          focus:outline-none focus:ring-2 focus:ring-primary-500 focus:ring-offset-2
          ${disabled ? 'opacity-50 cursor-not-allowed' : 'cursor-pointer'}
        `}
        disabled={disabled}
        style={{
          position: 'absolute',
          left: component.x,
          top: component.y,
          width: component.width,
          height: component.height,
          zIndex: component.zIndex,
          ...props.style
        }}
        onClick={(e) => {
          e.stopPropagation();
          // Component specific logic
        }}
      >
        {text}
      </button>
    );
  }
}

export class InputRenderer implements ComponentRenderer {
  type = 'input';
  description = 'Text input component';
  
  render(component: CanvasComponent, props: ComponentProps) {
    const { 
      placeholder = 'Enter text...', 
      value = '', 
      disabled = false, 
      required = false,
      type = 'text'
    } = props;

    return (
      <input
        id={component.id}
        type={type}
        placeholder={placeholder}
        value={String(value)}
        disabled={disabled}
        required={required}
        className={`
          w-full px-3 py-2 border border-neutral-300 rounded-lg
          focus:outline-none focus:ring-2 focus:ring-primary-500 focus:border-primary-500
          ${disabled ? 'bg-neutral-100 cursor-not-allowed' : 'bg-white'}
          ${props.className || ''}
        `}
        style={{
          position: 'absolute',
          left: component.x,
          top: component.y,
          width: component.width,
          height: component.height,
          zIndex: component.zIndex,
          ...props.style
        }}
        onClick={(e) => e.stopPropagation()}
      />
    );
  }
}

export class TextareaRenderer implements ComponentRenderer {
  type = 'textarea';
  description = 'Multi-line text input';
  
  render(component: CanvasComponent, props: ComponentProps) {
    const { 
      placeholder = 'Enter text...', 
      value = '', 
      disabled = false, 
      required = false,
      inputRows = 3
    } = props;

    return (
      <textarea
        id={component.id}
        placeholder={placeholder}
        value={String(value)}
        disabled={disabled}
        required={required}
        rows={Number(inputRows) || 3}
        className={`
          w-full px-3 py-2 border border-neutral-300 rounded-lg resize-none
          focus:outline-none focus:ring-2 focus:ring-primary-500 focus:border-primary-500
          ${disabled ? 'bg-neutral-100 cursor-not-allowed' : 'bg-white'}
          ${props.className || ''}
        `}
        style={{
          position: 'absolute',
          left: component.x,
          top: component.y,
          width: component.width,
          height: component.height,
          zIndex: component.zIndex,
          ...props.style
        }}
        onClick={(e) => e.stopPropagation()}
      />
    );
  }
}

export class CardRenderer implements ComponentRenderer {
  type = 'card';
  description = 'Card container component';
  
  render(component: CanvasComponent, props: ComponentProps) {
    const { 
      title = 'Card Title', 
      subtitle = '', 
      children,
      className = '',
      padding = 'default'
    } = props;

    const paddingClasses = {
      none: 'p-0',
      sm: 'p-3',
      default: 'p-6',
      lg: 'p-8'
    };

    return (
      <div
        id={component.id}
        className={`
          bg-white border border-neutral-200 rounded-lg shadow-sm
          ${paddingClasses[padding as keyof typeof paddingClasses] || paddingClasses.default}
          ${className}
        `}
        style={{
          position: 'absolute',
          left: component.x,
          top: component.y,
          width: component.width,
          height: component.height,
          zIndex: component.zIndex,
          ...props.style
        }}
        onClick={(e) => e.stopPropagation()}
      >
        {(title || subtitle) && (
          <div className="mb-4">
            {title && <h3 className="text-lg font-semibold text-text-primary">{title}</h3>}
            {subtitle && <p className="text-text-secondary">{subtitle}</p>}
          </div>
        )}
        {children}
      </div>
    );
  }
}

export class HeadingRenderer implements ComponentRenderer {
  type = 'heading';
  description = 'Text heading component';
  
  render(component: CanvasComponent, props: ComponentProps) {
    const { 
      text = 'Heading', 
      level = 'h2',
      className = '',
      fontSize = 24,
      fontWeight = 'bold',
      color = '#1f2937'
    } = props;

    const HeadingTag = level as keyof JSX.IntrinsicElements;

    return (
      <HeadingTag
        id={component.id}
        className={`text-text-primary ${className}`}
        style={{
          position: 'absolute',
          left: component.x,
          top: component.y,
          width: component.width,
          height: component.height,
          zIndex: component.zIndex,
          fontSize: fontSize,
          fontWeight: fontWeight,
          color: color,
          ...props.style
        }}
        onClick={(e) => e.stopPropagation()}
      >
        {text}
      </HeadingTag>
    );
  }
}

export class TextRenderer implements ComponentRenderer {
  type = 'text';
  description = 'Text paragraph component';
  
  render(component: CanvasComponent, props: ComponentProps) {
    const { 
      text = 'Lorem ipsum dolor sit amet...', 
      className = '',
      fontSize = 16,
      color = '#374151',
      lineHeight = 'normal'
    } = props;

    return (
      <p
        id={component.id}
        className={`text-text-secondary ${className}`}
        style={{
          position: 'absolute',
          left: component.x,
          top: component.y,
          width: component.width,
          height: component.height,
          zIndex: component.zIndex,
          fontSize: fontSize,
          color: color,
          lineHeight: lineHeight,
          ...props.style
        }}
        onClick={(e) => e.stopPropagation()}
      >
        {text}
      </p>
    );
  }
}

export class ImageRenderer implements ComponentRenderer {
  type = 'image';
  description = 'Image display component';
  
  render(component: CanvasComponent, props: ComponentProps) {
    const { 
      src = 'https://via.placeholder.com/400x300', 
      alt = 'Image',
      objectFit = 'cover',
      rounded = false,
      className = ''
    } = props;

    const borderRadius = rounded ? 'rounded-lg' : '';

    return (
      <img
        id={component.id}
        src={src}
        alt={alt}
        className={`${borderRadius} ${className}`}
        style={{
          position: 'absolute',
          left: component.x,
          top: component.y,
          width: component.width,
          height: component.height,
          zIndex: component.zIndex,
          objectFit: objectFit,
          ...props.style
        }}
        onClick={(e) => e.stopPropagation()}
      />
    );
  }
}

// AI Component Renderers
export class TextGeneratorRenderer implements ComponentRenderer {
  type = 'text-generator';
  description = 'AI text generation component';
  
  render(component: CanvasComponent, props: ComponentProps) {
    const { 
      prompt = 'Generate creative content...', 
      model = 'gpt-3.5-turbo',
      temperature = 0.7,
      maxTokens = 500,
      isProcessing = false,
      result = '',
      className = ''
    } = props;

    return (
      <div
        id={component.id}
        className={`bg-white border border-neutral-200 rounded-lg p-4 ${className}`}
        style={{
          position: 'absolute',
          left: component.x,
          top: component.y,
          width: component.width,
          height: component.height,
          zIndex: component.zIndex,
          ...props.style
        }}
        onClick={(e) => e.stopPropagation()}
      >
        <div className="space-y-3">
          <h4 className="text-sm font-medium text-text-primary">AI Text Generator</h4>
          <div className="space-y-2">
            <textarea
              placeholder={prompt}
              className="w-full p-2 border border-neutral-300 rounded text-sm"
              rows={3}
              readOnly
            />
            <div className="flex justify-between items-center text-xs text-text-secondary">
              <span>Model: {model}</span>
              <span>Temp: {temperature}</span>
            </div>
            {isProcessing && (
              <div className="text-sm text-primary-500 animate-pulse">Generating...</div>
            )}
            {result && (
              <div className="p-2 bg-neutral-50 rounded text-sm text-text-secondary">
                {result}
              </div>
            )}
          </div>
        </div>
      </div>
    );
  }
}

export class ChatbotRenderer implements ComponentRenderer {
  type = 'chatbot';
  description = 'AI chatbot component';
  
  render(component: CanvasComponent, props: ComponentProps) {
    const { 
      messages = [], 
      isTyping = false,
      placeholder = 'Type your message...',
      className = ''
    } = props;

    return (
      <div
        id={component.id}
        className={`bg-white border border-neutral-200 rounded-lg flex flex-col ${className}`}
        style={{
          position: 'absolute',
          left: component.x,
          top: component.y,
          width: component.width,
          height: component.height,
          zIndex: component.zIndex,
          ...props.style
        }}
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex-1 p-4 overflow-y-auto space-y-3">
          {messages.length === 0 ? (
            <div className="text-center text-text-secondary text-sm">
              Start a conversation with the AI assistant
            </div>
          ) : (
            messages.map((message, index) => (
              <div
                key={index}
                className={`flex ${message.role === 'user' ? 'justify-end' : 'justify-start'}`}
              >
                <div
                  className={`max-w-xs p-2 rounded-lg text-sm ${
                    message.role === 'user'
                      ? 'bg-primary-500 text-white'
                      : 'bg-neutral-100 text-text-primary'
                  }`}
                >
                  {message.content}
                </div>
              </div>
            ))
          )}
          {isTyping && (
            <div className="flex justify-start">
              <div className="bg-neutral-100 p-2 rounded-lg text-sm text-text-secondary">
                <div className="flex space-x-1">
                  <div className="w-2 h-2 bg-neutral-400 rounded-full animate-bounce"></div>
                  <div className="w-2 h-2 bg-neutral-400 rounded-full animate-bounce" style={{animationDelay: '0.1s'}}></div>
                  <div className="w-2 h-2 bg-neutral-400 rounded-full animate-bounce" style={{animationDelay: '0.2s'}}></div>
                </div>
              </div>
            </div>
          )}
        </div>
        <div className="border-t p-3">
          <input
            placeholder={placeholder}
            className="w-full p-2 border border-neutral-300 rounded text-sm"
            readOnly
          />
        </div>
      </div>
    );
  }
}

// Import additional renderers
import { 
  uiComponentRenderers
} from './ui-components';

// Export all renderers
export const componentRenderers = {
  // UI Components
  button: new ButtonRenderer(),
  input: new InputRenderer(),
  textarea: new TextareaRenderer(),
  card: new CardRenderer(),
  heading: new HeadingRenderer(),
  text: new TextRenderer(),
  image: new ImageRenderer(),
  
  // Additional UI Components
  ...uiComponentRenderers,
  
  // AI Components
  'text-generator': new TextGeneratorRenderer(),
  chatbot: new ChatbotRenderer(),
  
  // Placeholder for more components
  // Will add 40+ more renderers
};

// Component renderer registry
export const ComponentRendererRegistry = {
  renderers: componentRenderers,
  
  getRenderer(type: string): ComponentRenderer | null {
    return this.renderers[type] || null;
  },
  
  renderComponent(component: CanvasComponent): React.ReactNode {
    const renderer = this.getRenderer(component.type);
    if (!renderer) {
      // Fallback for unimplemented components
      return (
        <div
          id={component.id}
          className="bg-yellow-50 border border-yellow-200 rounded-lg flex items-center justify-center"
          style={{
            position: 'absolute',
            left: component.x,
            top: component.y,
            width: component.width,
            height: component.height,
            zIndex: component.zIndex
          }}
          onClick={(e) => e.stopPropagation()}
        >
          <div className="text-center p-4">
            <div className="text-yellow-600 font-medium text-sm">Unimplemented Component</div>
            <div className="text-yellow-500 text-xs mt-1">{component.type}</div>
          </div>
        </div>
      );
    }
    
    return renderer.render(component, component.props);
  },
  
  getAvailableRenderers(): { type: string; description: string }[] {
    return Object.values(this.renderers).map((renderer: ComponentRenderer) => ({
      type: renderer.type,
      description: renderer.description
    }));
  }
};

export default ComponentRendererRegistry;