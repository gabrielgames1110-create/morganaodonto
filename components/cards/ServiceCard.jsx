import React from 'react';
import { Icon } from '../core/Icon.jsx';

export function ServiceCard({
  title,
  description,
  imageSrc,
  imageAlt = '',
  media,
  icon = 'dental',
  href = '#',
  linkLabel = 'Saiba mais',
  target,
  headingLevel = 3,
  className,
}) {
  const Heading = 'h' + headingLevel;
  const hasMedia = !!(media || imageSrc);
  const iconEl = (
    <span className="service-card__icon" aria-hidden="true"><Icon name={icon} size={hasMedia ? 24 : 22} /></span>
  );
  return (
    <article className={['service-card', !hasMedia && 'service-card--compact', className].filter(Boolean).join(' ')}>
      {hasMedia ? (
        <div className="service-card__figure">
          <div className="service-card__media">{media || <img src={imageSrc} alt={imageAlt} loading="lazy" />}</div>
          {iconEl}
        </div>
      ) : iconEl}
      <div className="service-card__body">
        <Heading className="service-card__title">{title}</Heading>
        {description && <p className="service-card__description">{description}</p>}
        {href && (
          <a className="service-card__link" href={href} target={target} rel={target === '_blank' ? 'noopener' : undefined}>
            {linkLabel}
            <span className="visually-hidden">: {title}</span>
            <Icon name="arrow-right" size={16} />
          </a>
        )}
      </div>
    </article>
  );
}
