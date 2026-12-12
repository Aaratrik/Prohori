'use client';

import Link from 'next/link';
import { useMemo, useState } from 'react';
import { useI18n } from '@/components/providers/I18nProvider';
import { data, formatNumber, pick } from '@/lib/data';
import type { FacilityType } from '@/lib/types';

const TYPES: FacilityType[] = ['hospital', 'fire', 'police', 'shelter', 'blood'];
const TYPE_ICON: Record<FacilityType, string> = {
  hospital: 'fa-truck-medical',
  fire: 'fa-fire-extinguisher',
  police: 'fa-shield-halved',
  shelter: 'fa-house-chimney-crack',
  blood: 'fa-droplet',
};

/** Searchable list of verified service points. */
export default function ServicesDirectory() {
  const { lang, dict } = useI18n();
  const [type, setType] = useState<'all' | FacilityType>('all');
  const [division, setDivision] = useState('all');
  const [district, setDistrict] = useState('all');
  const [query, setQuery] = useState('');

  const districts = data.districts.filter((d) => division === 'all' || d.division === division);
  const nameOf = (list: { id: string; name_en: string; name_bn: string }[], id: string) => {
    const item = list.find((x) => x.id === id);
    return item ? pick(item, 'name', lang) : id;
  };

  const results = useMemo(() => {
    const q = query.trim().toLowerCase();
    return data.facilities.filter((f) => {
      if (type !== 'all' && f.type !== type) return false;
      if (division !== 'all' && f.division !== division) return false;
      if (district !== 'all' && f.district !== district) return false;
      if (!q) return true;
      return [f.name_en, f.name_bn, f.address_en, f.address_bn, f.district, f.division].some((v) => v.toLowerCase().includes(q));
    });
  }, [type, division, district, query]);

  return (
    <>
      <div className="card filter-panel">
        <div className="form-group">
          <label className="form-label" htmlFor="svcType">{dict.filter_category}</label>
          <select id="svcType" className="form-control" value={type} onChange={(e) => setType(e.target.value as 'all' | FacilityType)}>
            <option value="all">{dict.all_categories}</option>
            {TYPES.map((t) => (
              <option key={t} value={t}>{dict[`type_${t}`]}</option>
            ))}
          </select>
        </div>
        <div className="form-group">
          <label className="form-label" htmlFor="svcDivision">{dict.map_filter_division}</label>
          <select
            id="svcDivision"
            className="form-control"
            value={division}
            onChange={(e) => {
              setDivision(e.target.value);
              setDistrict('all');
            }}
          >
            <option value="all">{dict.map_all_divisions}</option>
            {data.divisions.map((d) => (
              <option key={d.id} value={d.id}>{pick(d, 'name', lang)}</option>
            ))}
          </select>
        </div>
        <div className="form-group">
          <label className="form-label" htmlFor="svcDistrict">{dict.filter_district}</label>
          <select id="svcDistrict" className="form-control" value={district} onChange={(e) => setDistrict(e.target.value)}>
            <option value="all">{dict.all_districts}</option>
            {districts.map((d) => (
              <option key={d.id} value={d.id}>{pick(d, 'name', lang)}</option>
            ))}
          </select>
        </div>
        <div className="form-group">
          <label className="form-label" htmlFor="svcSearch">{dict.search_keyword}</label>
          <input
            id="svcSearch"
            type="search"
            className="form-control"
            placeholder={dict.search_placeholder_services}
            value={query}
            onChange={(e) => setQuery(e.target.value)}
          />
        </div>
      </div>

      <p style={{ color: 'var(--text-muted)', fontSize: 14, marginBottom: '1rem' }} aria-live="polite">
        {formatNumber(results.length, lang)} {dict.results_count}
      </p>

      {results.length === 0 ? (
        <div className="card empty-state">{dict.no_results_found}</div>
      ) : (
        results.map((f) => (
          <div key={f.id} className="card list-card">
            <div style={{ flex: '1 1 320px' }}>
              <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap', marginBottom: 6 }}>
                <span className="badge badge-info">
                  <i className={`fa-solid ${TYPE_ICON[f.type]}`}></i> {dict[`type_${f.type}`]}
                </span>
                {f.verified && <span className="badge badge-verified">{dict.verified_badge}</span>}
              </div>
              <h3>{pick(f, 'name', lang)}</h3>
              <p style={{ fontSize: 14, color: 'var(--text-muted)', margin: '4px 0' }}>
                <i className="fa-solid fa-location-dot"></i> {pick(f, 'address', lang)} — {nameOf(data.districts, f.district)},{' '}
                {nameOf(data.divisions, f.division)}
              </p>
              <p style={{ fontSize: 13, color: 'var(--text-muted)' }}>
                <strong>{dict.hours}:</strong> {f.hours} &nbsp;•&nbsp; <strong>{dict.source}:</strong> {f.source}
              </p>
            </div>
            <div className="list-card-actions">
              <a href={`tel:${f.phone}`} className="btn btn-primary btn-sm">
                <i className="fa-solid fa-phone"></i> {f.phone}
              </a>
              <Link href={`/${lang}/map?focus=${f.id}`} className="btn btn-outline btn-sm">
                <i className="fa-solid fa-map-location-dot"></i> {dict.show_on_map}
              </Link>
              <a
                href={`https://www.google.com/maps/dir/?api=1&destination=${f.lat},${f.lng}`}
                target="_blank"
                rel="noopener noreferrer"
                className="btn btn-outline btn-sm"
              >
                <i className="fa-solid fa-diamond-turn-right"></i> {dict.directions}
              </a>
            </div>
          </div>
        ))
      )}
    </>
  );
}
