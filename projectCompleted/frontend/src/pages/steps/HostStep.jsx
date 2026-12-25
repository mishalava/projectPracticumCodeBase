import React, { useState } from 'react';
import OptionCard from '../../components/OptionCard';

export default function HostStep({ catalog, select }) {
  const [type, setType] = useState('hosts');
  const [withoutHost, setWithoutHost] = useState(false);
  return <>
    <div className="host-tabs" role="group" aria-label="Тип исполнителя">
      <button className={type === 'hosts' ? 'selected' : ''} onClick={() => setType('hosts')}>Ведущие</button>
      <button className={type === 'djs' ? 'selected' : ''} onClick={() => setType('djs')}>Диджеи</button>
    </div>
    <button className="host-skip" role="switch" aria-checked={withoutHost} onClick={() => setWithoutHost(!withoutHost)}>
      <span>Без ведущего или диджея</span><span className={'original-switch' + (withoutHost ? ' original-switch--on' : '')}><span /></span>
    </button>
    {withoutHost ? <button onClick={() => select('host_id', null)}>Далее</button> : type === 'hosts'
      ? catalog.hosts.map(item => <OptionCard key={item.id} item={item} description={item.description} onSelect={id => select('host_id', id)} />)
      : <p className="panel">Нет доступных диджеев</p>}
  </>;
}
